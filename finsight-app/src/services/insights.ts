import { Transaction, CategoryId } from '../types';

// Placeholder service for future FastAPI integration.
// Currently uses local heuristics / mock data only.
export async function extractReceiptMock(_imageUri: string): Promise<{
  merchant: string;
  date: string;
  amount: number;
  category: CategoryId;
  confidence: number;
  items: { name: string; price: number }[];
  uncertainFields: string[];
}> {
  // Simulate processing delay
  await new Promise((r) => setTimeout(r, 1200));
  return {
    merchant: 'Himalayan Java Restaurant',
    date: '2026-12-05',
    amount: 1250,
    category: 'Food',
    confidence: 0.98,
    items: [
      { name: '2x Cappuccino', price: 580 },
      { name: '1x Club Sandwich', price: 670 },
    ],
    uncertainFields: [],
  };
}

export function suggestCategory(merchant: string): CategoryId {
  const m = merchant.toLowerCase();
  if (/cafe|coffee|restaurant|food|kfc|bakery|java/.test(m)) return 'Food';
  if (/taxi|ride|pathao|uber|yatayat|fuel|petrol/.test(m)) return 'Transport';
  if (/mart|store|shop|bhatbhateni|daraz/.test(m)) return 'Shopping';
  if (/electric|water|internet|nea|worldlink|bill/.test(m)) return 'Bills';
  if (/salary|deposit|income/.test(m)) return 'Income';
  return 'Others';
}

// AI insights are sample/frontend-only until FastAPI ML endpoints are connected.
export function buildInsights(transactions: Transaction[], monthlyBudget: number) {
  const expenses = transactions.filter((t) => t.type === 'expense');
  const total = expenses.reduce((s, t) => s + t.amount, 0);
  const byCat: Record<string, number> = {};
  expenses.forEach((t) => { byCat[t.category] = (byCat[t.category] || 0) + t.amount; });
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
  const unusual = expenses.filter((t) => t.unusual);
  const overBudget = total > monthlyBudget;
  const forecast = Math.round(total * 1.08);
  return {
    topCategory: top ? { name: top[0], amount: top[1] } : null,
    totalSpent: total,
    unusual,
    overBudget,
    forecast,
    suggestions: [
      top ? `You spend the most on ${top[0]} (${top[1].toLocaleString()} NPR). Consider setting a tighter cap.` : 'Add more transactions to get personalized insights.',
      overBudget ? `You have exceeded your monthly budget of ${monthlyBudget.toLocaleString()} NPR.` : `You are within your monthly budget of ${monthlyBudget.toLocaleString()} NPR.`,
      `Based on recent activity, next month's spending is forecast around NPR ${forecast.toLocaleString()}.`,
    ],
  };
}
