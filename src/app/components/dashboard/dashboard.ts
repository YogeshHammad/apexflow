import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MockGraphQLService, Transaction, GraphQLLog } from '../../services/mock-graphql.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  readonly gqlService = inject(MockGraphQLService);
  private readonly router = inject(Router);

  // Tab state
  activeTab = signal<'overview' | 'transactions' | 'ecomm' | 'settings'>('overview');

  // Modal / Drawer visibility signals
  showDepositModal = signal(false);
  showWithdrawModal = signal(false);
  showNewTxnModal = signal(false);

  // Form Inputs
  depositAmount = signal(500);
  withdrawAmount = signal(100);
  
  // Custom Transaction Inputs
  newTxnMerchant = signal('');
  newTxnAmount = signal(250);
  newTxnCategory = signal('E-commerce Revenue');
  newTxnType = signal<'sale' | 'subscription' | 'deposit' | 'withdrawal'>('sale');

  // Search & Filter State
  searchTerm = signal('');
  selectedCategoryFilter = signal<string>('all');
  
  // GraphQL Console State
  selectedLog = signal<GraphQLLog | null>(null);

  // Running Notifications
  notificationMessage = signal('');
  notificationType = signal<'success' | 'danger'>('success');

  ngOnInit() {
    // Force redirect to landing page if user is not authenticated
    if (!this.gqlService.currentUser()) {
      this.router.navigate(['/login']);
      return;
    }
    // Set default selected log to the first log
    if (this.gqlService.graphqlLogs().length > 0) {
      this.selectedLog.set(this.gqlService.graphqlLogs()[0]);
    }
  }

  // Dynamic calculations computed from signals
  readonly filteredTransactions = computed(() => {
    let list = this.gqlService.transactions();
    const search = this.searchTerm().trim().toLowerCase();
    const cat = this.selectedCategoryFilter();

    if (search) {
      list = list.filter(t => 
        t.merchant.toLowerCase().includes(search) || 
        t.category.toLowerCase().includes(search) || 
        t.id.toLowerCase().includes(search)
      );
    }

    if (cat !== 'all') {
      list = list.filter(t => {
        if (cat === 'revenue') return t.type === 'sale' || t.type === 'deposit';
        if (cat === 'bills') return t.type === 'subscription' || t.type === 'withdrawal';
        return t.category.toLowerCase().includes(cat.toLowerCase());
      });
    }

    return list;
  });

  // Calculate totals for dashboard widgets
  readonly totalSales = computed(() => {
    return this.gqlService.transactions()
      .filter(t => t.type === 'sale')
      .reduce((sum, t) => sum + t.amount, 0);
  });

  readonly totalExpenses = computed(() => {
    return Math.abs(
      this.gqlService.transactions()
        .filter(t => t.type === 'subscription' || t.type === 'withdrawal')
        .reduce((sum, t) => sum + t.amount, 0)
    );
  });

  readonly transactionCount = computed(() => {
    return this.gqlService.transactions().length;
  });

  // SVG Chart Polyline Points Generator (Dynamically maps transactions over time)
  // Maps 7 points on an SVG viewbox width=500 height=150
  readonly chartPoints = computed(() => {
    const txns = [...this.gqlService.transactions()].reverse().slice(-7); // Last 7 chronological
    if (txns.length === 0) return '0,150 500,150';

    // Calculate running balance to plot
    let baseBalance = 15000;
    const balances = txns.map(t => {
      baseBalance += t.amount;
      return baseBalance;
    });

    const maxVal = Math.max(...balances, 30000);
    const minVal = Math.min(...balances, 5000);
    const range = maxVal - minVal || 1;

    // Generate SVG path coordinates
    const width = 500;
    const height = 140; // Padding inside 150 viewbox
    const step = width / (balances.length - 1 || 1);

    return balances.map((val, idx) => {
      const x = idx * step;
      // Flip Y because SVG 0 is top
      const y = height - ((val - minVal) / range) * 110 - 15;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
  });

  // Trigger Notifications
  private triggerNotification(msg: string, type: 'success' | 'danger' = 'success') {
    this.notificationMessage.set(msg);
    this.notificationType.set(type);
    setTimeout(() => {
      this.notificationMessage.set('');
    }, 4000);
  }

  // WALLET ACTIONS
  executeDeposit() {
    const amt = Number(this.depositAmount());
    if (isNaN(amt) || amt <= 0) return;

    this.gqlService.mutateDeposit(amt);
    this.showDepositModal.set(false);
    this.triggerNotification(`Simulated GraphQL Mutation: Deposited $${amt.toLocaleString()} to wallet!`);
    
    // Auto focus new log in console
    if (this.gqlService.graphqlLogs().length > 0) {
      this.selectedLog.set(this.gqlService.graphqlLogs()[0]);
    }
  }

  executeWithdrawal() {
    const amt = Number(this.withdrawAmount());
    const user = this.gqlService.currentUser();
    if (isNaN(amt) || amt <= 0 || !user) return;

    if (user.walletBalance < amt) {
      this.triggerNotification('Simulated GraphQL Error: Insufficient funds in wallet!', 'danger');
      return;
    }

    this.gqlService.mutateWithdraw(amt);
    this.showWithdrawModal.set(false);
    this.triggerNotification(`Simulated GraphQL Mutation: Withdrew $${amt.toLocaleString()} from wallet!`);

    if (this.gqlService.graphqlLogs().length > 0) {
      this.selectedLog.set(this.gqlService.graphqlLogs()[0]);
    }
  }

  // CUSTOM TRANSACTION DRAWER
  executeCreateCustomTransaction() {
    const merchant = this.newTxnMerchant().trim();
    const amt = Number(this.newTxnAmount());
    const cat = this.newTxnCategory();
    const type = this.newTxnType();

    if (!merchant || isNaN(amt) || amt <= 0) {
      this.triggerNotification('Please complete all fields.', 'danger');
      return;
    }

    // Check balance for withdrawal types
    const netAmount = (type === 'sale' || type === 'deposit') ? amt : -amt;
    const user = this.gqlService.currentUser();
    if (netAmount < 0 && user && user.walletBalance < Math.abs(netAmount)) {
      this.triggerNotification(`GraphQL Insufficient Funds: Cannot pay $${amt} from ledger balance!`, 'danger');
      return;
    }

    this.gqlService.mutateCreateTransaction(merchant, cat, amt, type);
    this.showNewTxnModal.set(false);
    this.newTxnMerchant.set('');
    
    this.triggerNotification(`GraphQL Mutation: Recorded transaction with '${merchant}'!`);

    if (this.gqlService.graphqlLogs().length > 0) {
      this.selectedLog.set(this.gqlService.graphqlLogs()[0]);
    }
  }

  // STORE SIMULATOR PURCHASES
  simulateEcommOrder(product: string, price: number, category: string) {
    const user = this.gqlService.currentUser();
    if (!user) return;

    if (user.walletBalance < price) {
      // Simulate GraphQL Custom Resolver error log inside console
      const errorQuery = `mutation BuyStoreItem($item: String!, $price: Float!) {
  purchaseDigitalItem(item: $item, price: $price) {
    status
    error
  }
}`;
      const errorResponse = {
        errors: [
          {
            message: "Insufficient funds: Purchase transaction failed in .NET DbContext ledger pipeline.",
            extensions: {
              code: "INSUFFICIENT_FUNDS",
              statusCode: 400,
              availableBalance: user.walletBalance,
              requiredBalance: price
            }
          }
        ]
      };

      // Manually add log inside console to show simulated server exception handling!
      this.gqlService.graphqlLogs.update(prev => [
        {
          timestamp: new Date().toLocaleTimeString(),
          type: 'MUTATION',
          operationName: 'BuyStoreItem',
          query: errorQuery,
          variables: JSON.stringify({ item: product, price }, null, 2),
          response: JSON.stringify(errorResponse, null, 2)
        },
        ...prev
      ]);

      if (this.gqlService.graphqlLogs().length > 0) {
        this.selectedLog.set(this.gqlService.graphqlLogs()[0]);
      }

      this.triggerNotification(`GraphQL Exception [400]: Insufficient Funds to buy '${product}'!`, 'danger');
      return;
    }

    // Process successful transaction
    this.gqlService.mutateCreateTransaction(
      `E-comm: ${product}`,
      category,
      price,
      'withdrawal'
    );

    this.triggerNotification(`Simulated Order Success: Purchased ${product} for $${price}!`);

    if (this.gqlService.graphqlLogs().length > 0) {
      this.selectedLog.set(this.gqlService.graphqlLogs()[0]);
    }
  }

  // SETTINGS PANEL
  regenerateApiKey() {
    const user = this.gqlService.currentUser();
    if (!user) return;

    const newKey = `ak_live_${Math.random().toString(36).substring(2, 22)}`;
    const updatedUser = { ...user, apiKey: newKey };
    
    this.gqlService.currentUser.set(updatedUser);
    localStorage.setItem('apex_user', JSON.stringify(updatedUser));

    const query = `mutation RegenerateKeys {
  regenerateDevApiKey {
    success
    newApiKey
  }
}`;
    const responseData = {
      data: {
        regenerateDevApiKey: {
          success: true,
          newApiKey: newKey
        }
      }
    };

    this.gqlService.graphqlLogs.update(prev => [
      {
        timestamp: new Date().toLocaleTimeString(),
        type: 'MUTATION',
        operationName: 'RegenerateKeys',
        query,
        response: JSON.stringify(responseData, null, 2)
      },
      ...prev
    ]);

    if (this.gqlService.graphqlLogs().length > 0) {
      this.selectedLog.set(this.gqlService.graphqlLogs()[0]);
    }

    this.triggerNotification('GraphQL API Key regenerated and synced successfully.');
  }

  // SELECT LOG IN CONSOLE
  selectGraphQLConsoleLog(log: GraphQLLog) {
    this.selectedLog.set(log);
  }
}
