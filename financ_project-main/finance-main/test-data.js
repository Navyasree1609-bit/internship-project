#!/usr/bin/env node
/**
 * Test script to load sample data and analyze transactions
 * Run: node test-data.js
 */

const fs = require('fs');
const path = require('path');

const API_URL = 'http://localhost:3000/api/demo-analyze';
const SAMPLE_DATA_PATH = path.join(__dirname, 'data', 'sample_transactions.json');

async function testAnalysis() {
  try {
    console.log('📊 Loading sample transaction data...\n');
    
    // Read sample data
    const sampleData = JSON.parse(fs.readFileSync(SAMPLE_DATA_PATH, 'utf-8'));
    
    // Convert to transaction string format
    const transactionText = sampleData.map(t => 
      `${t.description} - Rs ${t.amount}`
    ).join('\n');
    
    console.log(`📝 Sample Transactions (${sampleData.length} items):`);
    console.log('─'.repeat(50));
    sampleData.forEach((t, i) => {
      console.log(`${i + 1}. ${t.description}: Rs ${t.amount} (${t.note})`);
    });
    console.log('─'.repeat(50) + '\n');
    
    const totalSpend = sampleData.reduce((sum, t) => sum + t.amount, 0);
    const monthlyIncome = 50000; // Default test income
    
    console.log(`💰 Monthly Income (assumed): Rs ${monthlyIncome.toLocaleString()}`);
    console.log(`💸 Total Spending: Rs ${totalSpend.toLocaleString()}`);
    console.log(`📈 Spend Ratio: ${((totalSpend / monthlyIncome) * 100).toFixed(1)}%\n`);
    
    console.log('🔄 Analyzing transactions with AI...\n');
    
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transactions: transactionText,
        income: monthlyIncome
      })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const result = await response.json();
    
    console.log('✅ Analysis Results:\n');
    console.log('═'.repeat(60));
    
    if (result.categories) {
      console.log('\n📂 Spending by Category:');
      console.log('─'.repeat(60));
      Object.entries(result.categories).forEach(([cat, amount]) => {
        const pct = ((amount / totalSpend) * 100).toFixed(1);
        console.log(`  ${cat.padEnd(25)}: Rs ${String(amount).padEnd(10)} (${pct}%)`);
      });
    }
    
    if (result.financialHealthScore !== undefined) {
      console.log(`\n💯 Financial Health Score: ${result.financialHealthScore}/100`);
    }
    
    if (result.total !== undefined) {
      console.log(`\n💵 Total Spending: Rs ${result.total.toLocaleString()}`);
    }
    
    if (result.recommendations && Array.isArray(result.recommendations)) {
      console.log('\n💡 AI Recommendations:');
      console.log('─'.repeat(60));
      result.recommendations.forEach((rec, i) => {
        console.log(`  ${i + 1}. ${rec}`);
      });
    }
    
    if (result.analysis) {
      console.log('\n📋 Detailed Analysis:');
      console.log('─'.repeat(60));
      console.log(result.analysis);
    }
    
    console.log('\n' + '═'.repeat(60));
    console.log('\n✨ Data analysis complete! Visit http://localhost:3000 to explore.');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.log('\n💡 Make sure:');
    console.log('  1. Server is running: npm start');
    console.log('  2. Port 3000 is accessible');
    console.log('  3. Sample data exists at: ' + SAMPLE_DATA_PATH);
    process.exit(1);
  }
}

// Run test
testAnalysis();
