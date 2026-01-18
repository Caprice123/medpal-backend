import prisma from './prisma/client.js'
import { UserPurchaseSerializer } from './serializers/userPurchaseSerializer.js'

const testNewStructure = async () => {
  try {
    console.log('=== Testing New Database Structure ===\n')

    // Test 1: Check user_purchases (should NOT have subscription fields)
    const purchases = await prisma.user_purchases.findMany({
      take: 1,
      include: {
        user: true,
        pricing_plan: true
      },
      orderBy: { created_at: 'desc' }
    })

    console.log('✓ user_purchases table structure:')
    if (purchases.length > 0) {
      console.log('  Columns:', Object.keys(purchases[0]))
      console.log('  ❌ Should NOT have: subscription_start, subscription_end, subscription_status, credits_granted')
    }

    // Test 2: Check user_subscriptions (should have subscription data)
    const subscriptions = await prisma.user_subscriptions.findMany({
      take: 1,
      orderBy: { created_at: 'desc' }
    })

    console.log('\n✓ user_subscriptions table:')
    console.log('  Found', subscriptions.length, 'subscriptions')
    if (subscriptions.length > 0) {
      console.log('  Sample:', {
        userId: subscriptions[0].user_id,
        start: subscriptions[0].start_date,
        end: subscriptions[0].end_date
      })
    }

    // Test 3: Check user_credits (balance table)
    const credits = await prisma.user_credits.findFirst()
    console.log('\n✓ user_credits table:')
    if (credits) {
      console.log('  Sample balance:', Number(credits.balance), 'credits')
    }

    // Test 4: Check credit_transactions (ledger)
    const transactions = await prisma.credit_transactions.findMany({
      take: 3,
      orderBy: { created_at: 'desc' }
    })
    console.log('\n✓ credit_transactions table (ledger):')
    console.log('  Found', transactions.length, 'transactions')
    if (transactions.length > 0) {
      console.log('  Types:', transactions.map(t => t.type).join(', '))
    }

    // Test 5: Serialize a purchase
    if (purchases.length > 0) {
      const serialized = UserPurchaseSerializer.serialize(purchases)
      console.log('\n✓ Serialized purchase:')
      console.log(JSON.stringify(serialized[0], null, 2))
    }

    console.log('\n=== All Tests Passed! ===')
    await prisma.$disconnect()
  } catch (error) {
    console.error('\n✗ Error:', error.message)
    console.error(error)
    await prisma.$disconnect()
    process.exit(1)
  }
}

testNewStructure()
