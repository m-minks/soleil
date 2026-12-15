/* ============================================================
   SOLEIL — firebase-service.js
   Autenticação Google + Sincronização em tempo real Firestore
   (Projeto Firebase mantém o nome coalescere-express)
   ============================================================ */

const firebaseConfig = {
  apiKey: "AIzaSyDEKmkKtEq7aeSimt5NJmkfMJkUSLyZh20",
  authDomain: "coalescere-express.firebaseapp.com",
  projectId: "coalescere-express",
  storageBucket: "coalescere-express.firebasestorage.app",
  messagingSenderId: "870296467394",
  appId: "1:870296467394:web:7a531826c4c9ec6572c85b",
  measurementId: "G-F62VC61P39"
};

const FirebaseService = {
  auth: null,
  db: null,
  analytics: null,
  unsubProfile: null,
  unsubTransactions: null,
  unsubInvestments: null,

  init() {
    if (typeof firebase === 'undefined') {
      throw new Error('SDK do Firebase não carregou. Verifique sua conexão.');
    }

    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }

    this.auth = firebase.auth();
    this.db = firebase.firestore();

    try {
      if (firebase.analytics) {
        this.analytics = firebase.analytics();
      }
    } catch (e) {
      // Analytics opcional em ambientes locais
    }

    // Habilita persistência offline quando suportado
    this.db.enablePersistence({ synchronizeTabs: true }).catch(() => {});

    // Trata retorno de redirect caso popup tenha sido bloqueado
    this.auth.getRedirectResult().catch((err) => {
      if (err && err.code && err.code !== 'auth/null-user') {
        console.warn('Redirect auth aviso:', err);
      }
    });
  },

  onAuthChange(callback) {
    this.auth.onAuthStateChanged(callback);
  },

  async loginWithGoogle() {
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
      const result = await this.auth.signInWithPopup(provider);
      return result.user;
    } catch (err) {
      if (err.code === 'auth/popup-blocked') {
        await this.auth.signInWithRedirect(provider);
        return null;
      }
      throw err;
    }
  },

  async logout() {
    this.clearListeners();
    await this.auth.signOut();
  },

  clearListeners() {
    if (this.unsubProfile) { this.unsubProfile(); this.unsubProfile = null; }
    if (this.unsubTransactions) { this.unsubTransactions(); this.unsubTransactions = null; }
    if (this.unsubInvestments) { this.unsubInvestments(); this.unsubInvestments = null; }
  },

  listenUserData(uid, { onProfile, onTransactions, onInvestments, onError }) {
    this.clearListeners();

    const userRef = this.db.collection('users').doc(uid);

    this.unsubProfile = userRef.onSnapshot(
      (doc) => {
        onProfile(doc.exists ? doc.data() : null);
      },
      (err) => onError && onError(err)
    );

    this.unsubTransactions = userRef
      .collection('transactions')
      .orderBy('date', 'desc')
      .onSnapshot(
        (snap) => {
          const items = [];
          snap.forEach((d) => items.push({ id: d.id, ...d.data() }));
          // Ordena secundariamente por createdAtMs para lançamentos do mesmo dia
          items.sort((a, b) => {
            if (a.date !== b.date) return b.date.localeCompare(a.date);
            return (b.createdAtMs || 0) - (a.createdAtMs || 0);
          });
          onTransactions(items);
        },
        (err) => onError && onError(err)
      );

    this.unsubInvestments = userRef
      .collection('investments')
      .orderBy('createdAtMs', 'desc')
      .onSnapshot(
        (snap) => {
          const items = [];
          snap.forEach((d) => items.push({ id: d.id, ...d.data() }));
          onInvestments(items);
        },
        (err) => onError && onError(err)
      );
  },

  async saveProfile(uid, profileData) {
    const userRef = this.db.collection('users').doc(uid);
    const payload = {
      ...profileData,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    await userRef.set(payload, { merge: true });
  },

  async addTransaction(uid, tx) {
    const userRef = this.db.collection('users').doc(uid);
    const now = Date.now();
    await userRef.collection('transactions').add({
      ...tx,
      createdAtMs: now,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  },

  async deleteTransaction(uid, txId) {
    await this.db
      .collection('users')
      .doc(uid)
      .collection('transactions')
      .doc(txId)
      .delete();
  },

  async addInvestmentAporte(uid, { existingId, name, type, yieldText, goalAmount, amount, date, debitBalance }) {
    const userRef = this.db.collection('users').doc(uid);
    const batch = this.db.batch();
    const now = Date.now();
    let assetName = name;

    if (existingId) {
      const invRef = userRef.collection('investments').doc(existingId);
      const snap = await invRef.get();
      if (!snap.exists) throw new Error('Investimento não encontrado.');
      const current = snap.data();
      assetName = current.name;
      batch.update(invRef, {
        investedAmount: Number((Number(current.investedAmount || 0) + amount).toFixed(2)),
        currentValue: Number((Number(current.currentValue || 0) + amount).toFixed(2)),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    } else {
      const invRef = userRef.collection('investments').doc();
      batch.set(invRef, {
        name,
        type,
        yieldText: yieldText || '',
        goalAmount: Number(goalAmount || 0),
        investedAmount: Number(amount),
        currentValue: Number(amount),
        createdAtMs: now,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    }

    if (debitBalance) {
      const txRef = userRef.collection('transactions').doc();
      batch.set(txRef, {
        type: 'invest',
        amount: Number(amount),
        description: `Aporte: ${assetName}`,
        category: 'Investimento',
        categoryIcon: '◆',
        date,
        monthKey: date.slice(0, 7),
        createdAtMs: now,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    }

    await batch.commit();
  },

  async updateInvestment(uid, invId, data) {
    await this.db
      .collection('users')
      .doc(uid)
      .collection('investments')
      .doc(invId)
      .update({
        ...data,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
  },

  async deleteInvestment(uid, invId) {
    await this.db
      .collection('users')
      .doc(uid)
      .collection('investments')
      .doc(invId)
      .delete();
  }
};
