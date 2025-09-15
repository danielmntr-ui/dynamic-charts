// Function to generate large sample datasets for our application
// We will include financial data to match our banking/finance aesthetic

interface DataPoint {
  id: string;
  date: string;
  ticker: string;
  price: number;
  volume: number;
  change: number;
  changePercent: number;
  open: number;
  high: number;
  low: number;
  close: number;
  marketCap: number;
  sector: string;
  rating: string;
  analyst: string;
  recommendation: string;
  targetPrice: number;
}

const sectors = [
  'Technology', 'Financial Services', 'Healthcare', 'Consumer Cyclical', 
  'Communication Services', 'Industrials', 'Consumer Defensive', 'Energy', 
  'Basic Materials', 'Real Estate', 'Utilities'
];

const tickers = [
  'AAPL', 'MSFT', 'AMZN', 'GOOGL', 'META', 'TSLA', 'NVDA', 'JPM', 
  'V', 'UNH', 'JNJ', 'PG', 'MA', 'HD', 'BAC', 'XOM', 'ABBV', 'PFE',
  'CVX', 'AVGO', 'COST', 'DIS', 'CSCO', 'ADBE', 'PEP', 'CMCSA', 'NKE'
];

const analysts = [
  'Smith, Jane', 'Johnson, Mark', 'Williams, Sarah', 'Brown, David', 
  'Jones, Michael', 'Miller, Lisa', 'Davis, Robert', 'Garcia, Maria', 
  'Wilson, James', 'Taylor, Jennifer', 'Anderson, Thomas', 'Martinez, Carlos'
];

const recommendations = [
  'Strong Buy', 'Buy', 'Hold', 'Sell', 'Strong Sell'
];

const ratings = [
  'AAA', 'AA+', 'AA', 'AA-', 'A+', 'A', 'A-', 'BBB+', 'BBB', 'BBB-',
  'BB+', 'BB', 'BB-', 'B+', 'B', 'B-', 'CCC+', 'CCC', 'CCC-', 'D'
];

// Helper function to generate a random date within a range
const randomDate = (start: Date, end: Date): Date => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

// Helper function to format date as ISO string (YYYY-MM-DD)
const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

// Helper function to get a random element from an array
const getRandomElement = <T>(array: T[]): T => {
  return array[Math.floor(Math.random() * array.length)];
};

// Helper function to generate a random number between min and max (inclusive)
const getRandomNumber = (min: number, max: number, decimals: number = 2): number => {
  const randomNumber = Math.random() * (max - min) + min;
  return Number(randomNumber.toFixed(decimals));
};

// Generate sample data
export const generateSampleData = (count: number = 20000): DataPoint[] => {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setFullYear(endDate.getFullYear() - 2); // 2 years of data
  
  const data: DataPoint[] = [];
  
  for (let i = 0; i < count; i++) {
    const date = randomDate(startDate, endDate);
    const ticker = getRandomElement(tickers);
    const sector = getRandomElement(sectors);
    const analyst = getRandomElement(analysts);
    const recommendation = getRandomElement(recommendations);
    const rating = getRandomElement(ratings);
    
    const basePrice = getRandomNumber(10, 1000, 2);
    const open = getRandomNumber(basePrice * 0.95, basePrice * 1.05, 2);
    const close = getRandomNumber(basePrice * 0.95, basePrice * 1.05, 2);
    const high = Math.max(open, close) + getRandomNumber(0, 10, 2);
    const low = Math.min(open, close) - getRandomNumber(0, 10, 2);
    const change = close - open;
    const changePercent = (change / open) * 100;
    const volume = Math.floor(getRandomNumber(100000, 10000000, 0));
    const marketCap = Math.floor(close * volume * getRandomNumber(0.1, 0.5, 2));
    const targetPrice = getRandomNumber(close * 0.8, close * 1.2, 2);
    
    data.push({
      id: `row-${i}`,
      date: formatDate(date),
      ticker,
      price: close,
      volume,
      change,
      changePercent: Number(changePercent.toFixed(2)),
      open,
      high,
      low,
      close,
      marketCap,
      sector,
      rating,
      analyst,
      recommendation,
      targetPrice
    });
  }
  
  return data;
};

export default generateSampleData; 