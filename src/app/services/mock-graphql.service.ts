import { Injectable, signal, computed } from '@angular/core';

export interface Transaction {
  id: string;
  merchant: string;
  category: string;
  amount: number;
  type: 'deposit' | 'withdrawal' | 'sale' | 'subscription';
  status: 'completed' | 'pending' | 'failed';
  date: string;
}

export interface User {
  name: string;
  email: string;
  saasTier: 'Free' | 'Pro Startup' | 'Enterprise Elite';
  apiKey: string;
  walletBalance: number;
}

export interface GraphQLLog {
  timestamp: string;
  type: 'QUERY' | 'MUTATION';
  operationName: string;
  query: string;
  variables?: string;
  response: string;
}

@Injectable({
  providedIn: 'root',
})
export class MockGraphQLService {
  // GUEST FIRST DESIGN: Start with no logged-in user
  readonly currentUser = signal<User | null>(null);

  // Simulated User Credentials Registry
  readonly registeredUsers = signal<any[]>([
    {
      name: 'System Admin',
      email: 'admin@apexflow.io',
      password: 'admin1234',
      saasTier: 'Pro Startup',
      apiKey: 'ak_live_51Nx8gQFHqRzS42vGL92',
      walletBalance: 25480.50,
    }
  ]);

  readonly transactions = signal<Transaction[]>([
    {
      id: 'TXN-9082',
      merchant: 'Stripe SaaS Payout',
      category: 'E-commerce Revenue',
      amount: 4850.00,
      type: 'sale',
      status: 'completed',
      date: '2026-05-29T10:14:00Z',
    },
    {
      id: 'TXN-9081',
      merchant: 'Vercel Pro Hosting',
      category: 'Hosting & Infrastructure',
      amount: -40.00,
      type: 'subscription',
      status: 'completed',
      date: '2026-05-28T18:30:00Z',
    },
    {
      id: 'TXN-9080',
      merchant: 'Card Deposit (Chase *8831)',
      category: 'Wallet Top-up',
      amount: 1500.00,
      type: 'deposit',
      status: 'completed',
      date: '2026-05-28T09:12:00Z',
    },
    {
      id: 'TXN-9079',
      merchant: 'OpenAI API Token Usage',
      category: 'AI Services',
      amount: -124.50,
      type: 'withdrawal',
      status: 'completed',
      date: '2026-05-27T15:45:00Z',
    },
    {
      id: 'TXN-9078',
      merchant: 'Shopify Sales Gateway',
      category: 'E-commerce Revenue',
      amount: 3200.00,
      type: 'sale',
      status: 'completed',
      date: '2026-05-26T23:10:00Z',
    }
  ]);

  // Console log storage to display raw GraphQL requests in the client dashboard
  readonly graphqlLogs = signal<GraphQLLog[]>([
    {
      timestamp: new Date().toLocaleTimeString(),
      type: 'QUERY',
      operationName: 'GetSystemStatus',
      query: `query GetSystemStatus {
  health {
    status
    databaseConnected
    gcpRegion
  }
}`,
      response: JSON.stringify({
        data: {
          health: {
            status: "HEALTHY",
            databaseConnected: true,
            gcpRegion: "us-east1"
          }
        }
      }, null, 2)
    }
  ]);

  // Computed signals
  readonly balance = computed(() => {
    const user = this.currentUser();
    return user ? user.walletBalance : 0;
  });

  constructor() {
    // Load cached registry and active sessions
    const cachedUsersList = localStorage.getItem('apex_registry');
    const cachedUser = localStorage.getItem('apex_user');
    const cachedTxns = localStorage.getItem('apex_txns');
    
    if (cachedUsersList) {
      this.registeredUsers.set(JSON.parse(cachedUsersList));
    }
    if (cachedUser) {
      this.currentUser.set(JSON.parse(cachedUser));
    }
    if (cachedTxns) {
      this.transactions.set(JSON.parse(cachedTxns));
    }
  }

  private persist() {
    localStorage.setItem('apex_registry', JSON.stringify(this.registeredUsers()));
    
    const user = this.currentUser();
    if (user) {
      localStorage.setItem('apex_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('apex_user');
    }
    localStorage.setItem('apex_txns', JSON.stringify(this.transactions()));
  }

  private addLog(log: Omit<GraphQLLog, 'timestamp'>) {
    const newLog: GraphQLLog = {
      ...log,
      timestamp: new Date().toLocaleTimeString()
    };
    this.graphqlLogs.update(prev => [newLog, ...prev].slice(0, 15)); // Keep last 15 logs
  }

  // GRAPHQL SIMULATED API CALLS

  // Query: GetWallet
  queryWallet() {
    const query = `query GetWalletBalance {
  wallet {
    balance
    currency
    updatedAt
  }
}`;
    const responseData = {
      data: {
        wallet: {
          balance: this.balance(),
          currency: 'USD',
          updatedAt: new Date().toISOString()
        }
      }
    };
    this.addLog({
      type: 'QUERY',
      operationName: 'GetWalletBalance',
      query,
      response: JSON.stringify(responseData, null, 2)
    });
    return responseData;
  }

  // Mutation: Deposit Fund
  mutateDeposit(amount: number) {
    const user = this.currentUser();
    if (!user) return null;

    const newBalance = user.walletBalance + amount;
    const updatedUser = { ...user, walletBalance: newBalance };
    
    // Add transaction record
    const newTxn: Transaction = {
      id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      merchant: 'Card Deposit (Chase *8831)',
      category: 'Wallet Top-up',
      amount: amount,
      type: 'deposit',
      status: 'completed',
      date: new Date().toISOString()
    };

    // Update state
    this.currentUser.set(updatedUser);
    
    // Sync back in our mock database list
    this.registeredUsers.update(prev => prev.map(u => u.email === user.email ? { ...u, walletBalance: newBalance } : u));
    
    this.transactions.update(prev => [newTxn, ...prev]);
    this.persist();

    // Log simulated GraphQL call
    const query = `mutation AddWalletFunds($amount: Float!) {
  depositFunds(amount: $amount) {
    success
    newBalance
    transaction {
      id
      merchant
      amount
      type
      date
    }
  }
}`;
    const responseData = {
      data: {
        depositFunds: {
          success: true,
          newBalance: newBalance,
          transaction: newTxn
        }
      }
    };

    this.addLog({
      type: 'MUTATION',
      operationName: 'AddWalletFunds',
      query,
      variables: JSON.stringify({ amount }, null, 2),
      response: JSON.stringify(responseData, null, 2)
    });

    return responseData;
  }

  // Mutation: Withdraw Fund
  mutateWithdraw(amount: number) {
    const user = this.currentUser();
    if (!user || user.walletBalance < amount) return null;

    const newBalance = user.walletBalance - amount;
    const updatedUser = { ...user, walletBalance: newBalance };
    
    // Add transaction record
    const newTxn: Transaction = {
      id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      merchant: 'Express Payout Withdrawal',
      category: 'Business Withdrawal',
      amount: -amount,
      type: 'withdrawal',
      status: 'completed',
      date: new Date().toISOString()
    };

    // Update state
    this.currentUser.set(updatedUser);
    this.registeredUsers.update(prev => prev.map(u => u.email === user.email ? { ...u, walletBalance: newBalance } : u));
    this.transactions.update(prev => [newTxn, ...prev]);
    this.persist();

    // Log simulated GraphQL call
    const query = `mutation WithdrawWalletFunds($amount: Float!) {
  withdrawFunds(amount: $amount) {
    success
    newBalance
    transaction {
      id
      merchant
      amount
      type
      date
    }
  }
}`;
    const responseData = {
      data: {
        withdrawFunds: {
          success: true,
          newBalance: newBalance,
          transaction: newTxn
        }
      }
    };

    this.addLog({
      type: 'MUTATION',
      operationName: 'WithdrawWalletFunds',
      query,
      variables: JSON.stringify({ amount }, null, 2),
      response: JSON.stringify(responseData, null, 2)
    });

    return responseData;
  }

  // Mutation: Create E-Commerce Store Transaction
  mutateCreateTransaction(merchant: string, category: string, amount: number, type: 'sale' | 'subscription' | 'deposit' | 'withdrawal') {
    const user = this.currentUser();
    if (!user) return null;

    // A positive sale increases balance; subscription/withdrawal/etc negative reduces balance
    const netAmount = (type === 'sale' || type === 'deposit') ? amount : -amount;
    const newBalance = user.walletBalance + netAmount;
    
    const updatedUser = { ...user, walletBalance: newBalance };
    const newTxn: Transaction = {
      id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      merchant,
      category,
      amount: netAmount,
      type,
      status: 'completed',
      date: new Date().toISOString()
    };

    this.currentUser.set(updatedUser);
    this.registeredUsers.update(prev => prev.map(u => u.email === user.email ? { ...u, walletBalance: newBalance } : u));
    this.transactions.update(prev => [newTxn, ...prev]);
    this.persist();

    const query = `mutation RecordTransaction($input: TransactionInput!) {
  createTransaction(input: $input) {
    success
    newBalance
    transaction {
      id
      merchant
      category
      amount
      type
      status
      date
    }
  }
}`;
    const responseData = {
      data: {
        createTransaction: {
          success: true,
          newBalance: newBalance,
          transaction: newTxn
        }
      }
    };

    this.addLog({
      type: 'MUTATION',
      operationName: 'RecordTransaction',
      query,
      variables: JSON.stringify({ input: { merchant, category, amount: netAmount, type } }, null, 2),
      response: JSON.stringify(responseData, null, 2)
    });

    return responseData;
  }

  // Mutation: Logical Authenticate User with Password checks
  mutateLogin(email: string, password: string) {
    const matched = this.registeredUsers().find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!matched) {
      return null; // Triggers validation alerts in the component
    }

    const sessionUser: User = {
      name: matched.name,
      email: matched.email,
      saasTier: matched.saasTier,
      apiKey: matched.apiKey,
      walletBalance: matched.walletBalance
    };

    this.currentUser.set(sessionUser);
    this.persist();

    const query = `mutation AuthenticateUser($email: String!, $password: String!) {
  login(email: $email, password: $password) {
    token
    user {
      name
      email
      saasTier
      walletBalance
      apiKey
    }
  }
}`;
    const responseData = {
      data: {
        login: {
          token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
          user: sessionUser
        }
      }
    };

    this.addLog({
      type: 'MUTATION',
      operationName: 'AuthenticateUser',
      query,
      variables: JSON.stringify({ email, password: '••••••••••' }, null, 2),
      response: JSON.stringify(responseData, null, 2)
    });

    return responseData;
  }

  // Mutation: User Register (Securely appends user registry without logging in!)
  mutateRegister(name: string, email: string, password: string) {
    const exists = this.registeredUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      return { success: false, error: 'EMAIL_ALREADY_EXISTS' };
    }

    const selectedTier = (localStorage.getItem('selected_tier') as any) || 'Free';

    const newUser = {
      name: name,
      email: email,
      password: password,
      saasTier: selectedTier,
      apiKey: `ak_live_${Math.random().toString(36).substring(2, 22)}`,
      walletBalance: selectedTier === 'Enterprise Elite' ? 50000.00 : selectedTier === 'Pro Startup' ? 10000.00 : 1000.00,
    };

    // Store in mock databases
    this.registeredUsers.update(prev => [...prev, newUser]);
    this.persist();

    const query = `mutation RegisterUser($input: RegistrationInput!) {
  register(input: $input) {
    success
    user {
      name
      email
      saasTier
      walletBalance
      apiKey
    }
  }
}`;
    const responseData = {
      data: {
        register: {
          success: true,
          user: {
            name: newUser.name,
            email: newUser.email,
            saasTier: newUser.saasTier,
            apiKey: newUser.apiKey,
            walletBalance: newUser.walletBalance
          }
        }
      }
    };

    this.addLog({
      type: 'MUTATION',
      operationName: 'RegisterUser',
      query,
      variables: JSON.stringify({ input: { name, email } }, null, 2),
      response: JSON.stringify(responseData, null, 2)
    });

    return { success: true, user: newUser };
  }

  // Mutation: Upgrade SaaS Tier
  mutateUpgradeSaaSTier(tier: 'Free' | 'Pro Startup' | 'Enterprise Elite') {
    const user = this.currentUser();
    if (!user) return null;

    let price = 0;
    if (tier === 'Pro Startup') price = 99;
    if (tier === 'Enterprise Elite') price = 499;

    const newBalance = user.walletBalance - price;
    const updatedUser: User = {
      ...user,
      saasTier: tier,
      walletBalance: newBalance
    };

    // Record dynamic billing transaction
    const newTxn: Transaction = {
      id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      merchant: `ApexFlow SaaS ${tier} Charge`,
      category: 'Platform Subscription',
      amount: -price,
      type: 'subscription',
      status: 'completed',
      date: new Date().toISOString()
    };

    this.currentUser.set(updatedUser);
    this.registeredUsers.update(prev => prev.map(u => u.email === user.email ? { ...u, saasTier: tier, walletBalance: newBalance } : u));
    this.transactions.update(prev => [newTxn, ...prev]);
    this.persist();

    const query = `mutation UpgradeSaaS($tier: SaaSPlan!) {
  upgradeSubscription(tier: $tier) {
    success
    currentTier
    newBalance
    invoice {
      id
      merchant
      amount
    }
  }
}`;
    const responseData = {
      data: {
        upgradeSubscription: {
          success: true,
          currentTier: tier,
          newBalance: newBalance,
          invoice: {
            id: newTxn.id,
            merchant: newTxn.merchant,
            amount: -price
          }
        }
      }
    };

    this.addLog({
      type: 'MUTATION',
      operationName: 'UpgradeSaaS',
      query,
      variables: JSON.stringify({ tier }, null, 2),
      response: JSON.stringify(responseData, null, 2)
    });

    return responseData;
  }

  // Action: Logout
  mutateLogout() {
    this.currentUser.set(null);
    localStorage.removeItem('apex_user');
    
    const query = `mutation ClearUserSession {
  logout {
    success
  }
}`;
    const responseData = {
      data: {
        logout: {
          success: true
        }
      }
    };

    this.addLog({
      type: 'MUTATION',
      operationName: 'ClearUserSession',
      query,
      response: JSON.stringify(responseData, null, 2)
    });

    return responseData;
  }
}
