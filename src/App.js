import React, { useState, useEffect } from 'react';
import { Wallet, Plus, TrendingUp, TrendingDown, Target, Users, BarChart3, ArrowRight, X, Trash2 } from 'lucide-react';

const CashWalletApp = () => {
  const [wallets, setWallets] = useState([]);
  const [activeWallet, setActiveWallet] = useState(null);
  const [showAddWallet, setShowAddWallet] = useState(false);
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [showAddSaving, setShowAddSaving] = useState(false);
  const [showAddDebt, setShowAddDebt] = useState(false);
  const [newWalletName, setNewWalletName] = useState('');
  const [transactionForm, setTransactionForm] = useState({ type: 'expense', amount: '', description: '', date: new Date().toISOString().split('T')[0] });
  const [savingForm, setSavingForm] = useState({ goal: '', target: '', current: 0 });
  const [debtForm, setDebtForm] = useState({ person: '', amount: '', description: '', type: 'owe' });

  useEffect(() => {
    const saved = localStorage.getItem('wallets');
    if (saved) setWallets(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('wallets', JSON.stringify(wallets));
  }, [wallets]);

  const addWallet = () => {
    if (newWalletName.trim()) {
      setWallets([...wallets, { 
        id: Date.now(), 
        name: newWalletName, 
        transactions: [],
        savings: [],
        debts: []
      }]);
      setNewWalletName('');
      setShowAddWallet(false);
    }
  };

  const deleteWallet = (id) => {
    if (window.confirm('האם אתה בטוח שברצונך למחוק ארנק זה?')) {
      setWallets(wallets.filter(w => w.id !== id));
      if (activeWallet?.id === id) setActiveWallet(null);
    }
  };

  const addTransaction = () => {
    if (transactionForm.amount && transactionForm.description) {
      const updated = wallets.map(w => 
        w.id === activeWallet.id 
          ? { ...w, transactions: [...w.transactions, { ...transactionForm, id: Date.now(), amount: parseFloat(transactionForm.amount) }] }
          : w
      );
      setWallets(updated);
      setActiveWallet(updated.find(w => w.id === activeWallet.id));
      setTransactionForm({ type: 'expense', amount: '', description: '', date: new Date().toISOString().split('T')[0] });
      setShowAddTransaction(false);
    }
  };

  const addSaving = () => {
    if (savingForm.goal && savingForm.target) {
      const updated = wallets.map(w => 
        w.id === activeWallet.id 
          ? { ...w, savings: [...w.savings, { ...savingForm, id: Date.now(), target: parseFloat(savingForm.target), current: parseFloat(savingForm.current) }] }
          : w
      );
      setWallets(updated);
      setActiveWallet(updated.find(w => w.id === activeWallet.id));
      setSavingForm({ goal: '', target: '', current: 0 });
      setShowAddSaving(false);
    }
  };

  const addDebt = () => {
    if (debtForm.person && debtForm.amount) {
      const updated = wallets.map(w => 
        w.id === activeWallet.id 
          ? { ...w, debts: [...w.debts, { ...debtForm, id: Date.now(), amount: parseFloat(debtForm.amount) }] }
          : w
      );
      setWallets(updated);
      setActiveWallet(updated.find(w => w.id === activeWallet.id));
      setDebtForm({ person: '', amount: '', description: '', type: 'owe' });
      setShowAddDebt(false);
    }
  };

  const deleteTransaction = (id) => {
    const updated = wallets.map(w => 
      w.id === activeWallet.id 
        ? { ...w, transactions: w.transactions.filter(t => t.id !== id) }
        : w
    );
    setWallets(updated);
    setActiveWallet(updated.find(w => w.id === activeWallet.id));
  };

  const deleteSaving = (id) => {
    const updated = wallets.map(w => 
      w.id === activeWallet.id 
        ? { ...w, savings: w.savings.filter(s => s.id !== id) }
        : w
    );
    setWallets(updated);
    setActiveWallet(updated.find(w => w.id === activeWallet.id));
  };

  const deleteDebt = (id) => {
    const updated = wallets.map(w => 
      w.id === activeWallet.id 
        ? { ...w, debts: w.debts.filter(d => d.id !== id) }
        : w
    );
    setWallets(updated);
    setActiveWallet(updated.find(w => w.id === activeWallet.id));
  };

  const getBalance = (wallet) => {
    return wallet.transactions.reduce((sum, t) => 
      t.type === 'income' ? sum + t.amount : sum - t.amount, 0
    );
  };

  const getMonthlyStats = (wallet) => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const monthlyTransactions = wallet.transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    const income = monthlyTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expenses = monthlyTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

    return { income, expenses, net: income - expenses };
  };

  if (activeWallet) {
    const balance = getBalance(activeWallet);
    const stats = getMonthlyStats(activeWallet);

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4" dir="rtl">
        <div className="max-w-4xl mx-auto">
          <button 
            onClick={() => setActiveWallet(null)}
            className="mb-4 px-4 py-2 bg-white rounded-lg shadow hover:shadow-md transition-shadow flex items-center gap-2"
          >
            <ArrowRight size={20} /> חזרה לדף הבית
          </button>

          <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-3xl font-bold text-gray-800">{activeWallet.name}</h1>
              <div className="text-left">
                <div className="text-sm text-gray-500">יתרה כוללת</div>
                <div className={`text-2xl font-bold ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ₪{balance.toFixed(2)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600">הכנסות חודש זה</div>
                <div className="text-xl font-bold text-green-600">₪{stats.income.toFixed(2)}</div>
              </div>
              <div className="bg-red-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600">הוצאות חודש זה</div>
                <div className="text-xl font-bold text-red-600">₪{stats.expenses.toFixed(2)}</div>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-sm text-gray-600">נטו חודש זה</div>
                <div className={`text-xl font-bold ${stats.net >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                  ₪{stats.net.toFixed(2)}
                </div>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <BarChart3 className="text-blue-600" /> תנועות
                </h2>
                <button 
                  onClick={() => setShowAddTransaction(true)}
                  className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Plus size={20} />
                </button>
              </div>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {activeWallet.transactions.sort((a, b) => new Date(b.date) - new Date(a.date)).map(t => (
                  <div key={t.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      {t.type === 'income' ? 
                        <TrendingUp className="text-green-600" size={20} /> : 
                        <TrendingDown className="text-red-600" size={20} />
                      }
                      <div>
                        <div className="font-semibold">{t.description}</div>
                        <div className="text-sm text-gray-500">{new Date(t.date).toLocaleDateString('he-IL')}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                        {t.type === 'income' ? '+' : '-'}₪{t.amount.toFixed(2)}
                      </span>
                      <button onClick={() => deleteTransaction(t.id)} className="text-red-500 hover:text-red-700">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-2xl shadow-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <Target className="text-purple-600" /> חסכונות
                  </h2>
                  <button 
                    onClick={() => setShowAddSaving(true)}
                    className="p-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                  >
                    <Plus size={20} />
                  </button>
                </div>
                <div className="space-y-3">
                  {activeWallet.savings.map(s => (
                    <div key={s.id} className="p-3 bg-purple-50 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-semibold">{s.goal}</span>
                        <button onClick={() => deleteSaving(s.id)} className="text-red-500 hover:text-red-700">
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div className="text-sm text-gray-600 mb-1">
                        ₪{s.current.toFixed(2)} / ₪{s.target.toFixed(2)}
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-purple-600 h-2 rounded-full" 
                          style={{ width: `${Math.min((s.current / s.target) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <Users className="text-orange-600" /> חובות
                  </h2>
                  <button 
                    onClick={() => setShowAddDebt(true)}
                    className="p-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                  >
                    <Plus size={20} />
                  </button>
                </div>
                <div className="space-y-2">
                  {activeWallet.debts.map(d => (
                    <div key={d.id} className="p-3 bg-orange-50 rounded-lg">
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="font-semibold">
                            {d.type === 'owe' ? 'חייב ל' : 'חייבים לי'}: {d.person}
                          </div>
                          <div className="text-sm text-gray-600">{d.description}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`font-bold ${d.type === 'owe' ? 'text-red-600' : 'text-green-600'}`}>
                            ₪{d.amount.toFixed(2)}
                          </span>
                          <button onClick={() => deleteDebt(d.id)} className="text-red-500 hover:text-red-700">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {showAddTransaction && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-2xl p-6 w-full max-w-md">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold">הוספת תנועה</h3>
                  <button onClick={() => setShowAddTransaction(false)}><X /></button>
                </div>
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setTransactionForm({...transactionForm, type: 'expense'})}
                      className={`flex-1 py-2 rounded-lg ${transactionForm.type === 'expense' ? 'bg-red-600 text-white' : 'bg-gray-200'}`}
                    >
                      הוצאה
                    </button>
                    <button 
                      onClick={() => setTransactionForm({...transactionForm, type: 'income'})}
                      className={`flex-1 py-2 rounded-lg ${transactionForm.type === 'income' ? 'bg-green-600 text-white' : 'bg-gray-200'}`}
                    >
                      הכנסה
                    </button>
                  </div>
                  <input 
                    type="number" 
                    placeholder="סכום" 
                    value={transactionForm.amount}
                    onChange={(e) => setTransactionForm({...transactionForm, amount: e.target.value})}
                    className="w-full p-3 border rounded-lg"
                  />
                  <input 
                    type="text" 
                    placeholder="תיאור" 
                    value={transactionForm.description}
                    onChange={(e) => setTransactionForm({...transactionForm, description: e.target.value})}
                    className="w-full p-3 border rounded-lg"
                  />
                  <input 
                    type="date" 
                    value={transactionForm.date}
                    onChange={(e) => setTransactionForm({...transactionForm, date: e.target.value})}
                    className="w-full p-3 border rounded-lg"
                  />
                  <button 
                    onClick={addTransaction}
                    className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
                  >
                    הוסף
                  </button>
                </div>
              </div>
            </div>
          )}

          {showAddSaving && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-2xl p-6 w-full max-w-md">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold">הוספת חיסכון</h3>
                  <button onClick={() => setShowAddSaving(false)}><X /></button>
                </div>
                <div className="space-y-4">
                  <input 
                    type="text" 
                    placeholder="מטרה (למשל: טלפון חדש)" 
                    value={savingForm.goal}
                    onChange={(e) => setSavingForm({...savingForm, goal: e.target.value})}
                    className="w-full p-3 border rounded-lg"
                  />
                  <input 
                    type="number" 
                    placeholder="סכום יעד" 
                    value={savingForm.target}
                    onChange={(e) => setSavingForm({...savingForm, target: e.target.value})}
                    className="w-full p-3 border rounded-lg"
                  />
                  <input 
                    type="number" 
                    placeholder="סכום נוכחי" 
                    value={savingForm.current}
                    onChange={(e) => setSavingForm({...savingForm, current: e.target.value})}
                    className="w-full p-3 border rounded-lg"
                  />
                  <button 
                    onClick={addSaving}
                    className="w-full py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-semibold"
                  >
                    הוסף
                  </button>
                </div>
              </div>
            </div>
          )}

          {showAddDebt && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-2xl p-6 w-full max-w-md">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold">הוספת חוב</h3>
                  <button onClick={() => setShowAddDebt(false)}><X /></button>
                </div>
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setDebtForm({...debtForm, type: 'owe'})}
                      className={`flex-1 py-2 rounded-lg ${debtForm.type === 'owe' ? 'bg-red-600 text-white' : 'bg-gray-200'}`}
                    >
                      אני חייב
                    </button>
                    <button 
                      onClick={() => setDebtForm({...debtForm, type: 'owed'})}
                      className={`flex-1 py-2 rounded-lg ${debtForm.type === 'owed' ? 'bg-green-600 text-white' : 'bg-gray-200'}`}
                    >
                      חייבים לי
                    </button>
                  </div>
                  <input 
                    type="text" 
                    placeholder="שם האדם" 
                    value={debtForm.person}
                    onChange={(e) => setDebtForm({...debtForm, person: e.target.value})}
                    className="w-full p-3 border rounded-lg"
                  />
                  <input 
                    type="number" 
                    placeholder="סכום" 
                    value={debtForm.amount}
                    onChange={(e) => setDebtForm({...debtForm, amount: e.target.value})}
                    className="w-full p-3 border rounded-lg"
                  />
                  <input 
                    type="text" 
                    placeholder="תיאור" 
                    value={debtForm.description}
                    onChange={(e) => setDebtForm({...debtForm, description: e.target.value})}
                    className="w-full p-3 border rounded-lg"
                  />
                  <button 
                    onClick={addDebt}
                    className="w-full py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-semibold"
                  >
                    הוסף
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4" dir="rtl">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">הארנקים שלי</h1>
          <p className="text-gray-600">נהל את הכספים שלך בקלות ובפשטות</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wallets.map(wallet => {
            const balance = getBalance(wallet);
            return (
              <div 
                key={wallet.id}
                className="bg-white rounded-2xl shadow-xl p-6 hover:shadow-2xl transition-shadow cursor-pointer"
                onClick={() => setActiveWallet(wallet)}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-blue-100 rounded-full">
                      <Wallet size={24} />
                    </div>
                    <h3 className="text-xl font-bold">{wallet.name}</h3>
                  </div>
                  <button 
                    onClick={(e) => { e.stopPropagation(); deleteWallet(wallet.id); }}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
                <div className={`text-3xl font-bold mb-4 ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ₪{balance.toFixed(2)}
                </div>
                <div className="flex gap-4 text-sm text-gray-600">
                  <div>
                    <div className="font-semibold">תנועות</div>
                    <div>{wallet.transactions.length}</div>
                  </div>
                  <div>
                    <div className="font-semibold">חסכונות</div>
                    <div>{wallet.savings.length}</div>
                  </div>
                  <div>
                    <div className="font-semibold">חובות</div>
                    <div>{wallet.debts.length}</div>
                  </div>
                </div>
              </div>
            );
          })}

          <div 
            onClick={() => setShowAddWallet(true)}
            className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-xl p-6 hover:shadow-2xl transition-shadow cursor-pointer flex flex-col items-center justify-center text-white"
          >
            <Plus size={48} />
            <span className="text-xl font-bold mt-3">הוסף ארנק חדש</span>
          </div>
        </div>

        {showAddWallet && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">ארנק חדש</h3>
                <button onClick={() => setShowAddWallet(false)}><X /></button>
              </div>
              <input 
                type="text" 
                placeholder="שם הארנק" 
                value={newWalletName}
                onChange={(e) => setNewWalletName(e.target.value)}
                className="w-full p-3 border rounded-lg mb-4"
                onKeyPress={(e) => e.key === 'Enter' && addWallet()}
              />
              <button 
                onClick={addWallet}
                className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
              >
                הוסף ארנק
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CashWalletApp;