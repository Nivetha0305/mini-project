require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const Customer = require('../models/Customer');
const Plan = require('../models/Plan');
const Subscription = require('../models/Subscription');
const Bill = require('../models/Bill');
const Payment = require('../models/Payment');
const Usage = require('../models/Usage');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([
      Customer.deleteMany({}),
      Plan.deleteMany({}),
      Subscription.deleteMany({}),
      Bill.deleteMany({}),
      Payment.deleteMany({}),
      Usage.deleteMany({}),
      Complaint.deleteMany({}),
      Notification.deleteMany({}),
      ActivityLog.deleteMany({}),
    ]);

    const adminHash = await bcrypt.hash('123456', 10);
    const customerHash = await bcrypt.hash('1234', 10);

    const customers = await Customer.insertMany([
      {
        customerName: 'Vikram Mehta',
        phoneNumber: '+91 9800000001',
        email: 'admin@telecompro.com',
        passwordHash: adminHash,
        address: 'TelecomPro HQ, Cyber Hub, Gurugram',
        role: 'admin',
      },
      {
        customerName: 'Aarav Sharma',
        phoneNumber: '+91 9876543210',
        email: 'customer@gmail.com',
        passwordHash: customerHash,
        address: '402, Sapphire Heights, Indiranagar, Bengaluru',
        role: 'customer',
      },
      {
        customerName: 'Priya Patel',
        phoneNumber: '+91 9876543211',
        email: 'priya.patel@example.com',
        passwordHash: customerHash,
        address: '18, Green Park Avenue, Ahmedabad',
        role: 'customer',
      },
      {
        customerName: 'Rohan Verma',
        phoneNumber: '+91 9876543212',
        email: 'rohan.verma@example.com',
        passwordHash: customerHash,
        address: '22B, Marine Drive, Mumbai',
        role: 'customer',
      },
      {
        customerName: 'Sneha Iyer',
        phoneNumber: '+91 9876543213',
        email: 'sneha.iyer@example.com',
        passwordHash: customerHash,
        address: '7, Adyar Main Road, Chennai',
        role: 'customer',
      },
    ]);

    const [admin, aarav, priya, rohan, sneha] = customers;

    const plans = await Plan.insertMany([
      {
        planName: 'Basic Pack',
        planType: 'Prepaid',
        monthlyRent: 199,
        yearlyRent: 1999,
        dataLimit: '1 GB/day',
        dataLimitGB: 30,
        callLimit: '100 minutes',
        callMinutesLimit: 100,
        smsLimit: 100,
        description: 'Essential everyday connectivity with 1 GB/day high-speed 5G data and 100 call minutes.',
        status: 'Active',
      },
      {
        planName: 'Premium Pack',
        planType: 'Prepaid',
        monthlyRent: 399,
        yearlyRent: 3999,
        dataLimit: '2 GB/day',
        dataLimitGB: 60,
        callLimit: 'Unlimited',
        callMinutesLimit: -1,
        smsLimit: 100,
        description: 'Most popular 5G plan with 2 GB/day data, unlimited voice calls across India, and 100 SMS.',
        status: 'Active',
      },
      {
        planName: 'Family Pack',
        planType: 'Postpaid',
        monthlyRent: 799,
        yearlyRent: 7999,
        dataLimit: '5 GB/day',
        dataLimitGB: 150,
        callLimit: 'Unlimited',
        callMinutesLimit: -1,
        smsLimit: 500,
        description: 'High-capacity postpaid plan with 5 GB/day 5G data, unlimited calls, 500 SMS, and priority support.',
        status: 'Active',
      },
      {
        planName: 'Ultra Pack',
        planType: 'Postpaid',
        monthlyRent: 999,
        yearlyRent: 9999,
        dataLimit: '10 GB/day',
        dataLimitGB: 300,
        callLimit: 'Unlimited',
        callMinutesLimit: -1,
        smsLimit: 1000,
        description: 'Ultra-fast 5G experience with 10 GB/day data, unlimited calling, 1000 SMS, and international roaming perks.',
        status: 'Active',
      },
      {
        planName: 'Student Saver',
        planType: 'Prepaid',
        monthlyRent: 149,
        yearlyRent: 1499,
        dataLimit: '1.5 GB/day',
        dataLimitGB: 45,
        callLimit: '300 minutes',
        callMinutesLimit: 300,
        smsLimit: 100,
        description: 'Budget-friendly prepaid plan tailored for students with 1.5 GB/day data and 300 voice minutes.',
        status: 'Active',
      },
      {
        planName: 'Enterprise Max',
        planType: 'Postpaid',
        monthlyRent: 1499,
        yearlyRent: 14999,
        dataLimit: '15 GB/day',
        dataLimitGB: 450,
        callLimit: 'Unlimited',
        callMinutesLimit: -1,
        smsLimit: 2000,
        description: 'Business-grade postpaid connectivity with dedicated 5G bandwidth, 15 GB/day, and 24/7 SLA.',
        status: 'Active',
      },
    ]);

    const [basicPlan, premiumPlan, familyPlan, ultraPlan] = plans;

    const now = new Date();
    const daysAgo = (d) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);
    const daysFromNow = (d) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);

    const subscriptions = await Subscription.insertMany([
      {
        customerId: aarav._id,
        planId: premiumPlan._id,
        billingCycle: 'Monthly',
        startDate: daysAgo(18),
        endDate: daysFromNow(12),
        status: 'Active',
      },
      {
        customerId: aarav._id,
        planId: basicPlan._id,
        billingCycle: 'Monthly',
        startDate: daysAgo(50),
        endDate: daysAgo(20),
        status: 'Expired',
      },
      {
        customerId: priya._id,
        planId: familyPlan._id,
        billingCycle: 'Monthly',
        startDate: daysAgo(10),
        endDate: daysFromNow(20),
        status: 'Active',
      },
      {
        customerId: rohan._id,
        planId: ultraPlan._id,
        billingCycle: 'Monthly',
        startDate: daysAgo(5),
        endDate: daysFromNow(25),
        status: 'Active',
      },
      {
        customerId: sneha._id,
        planId: basicPlan._id,
        billingCycle: 'Monthly',
        startDate: daysAgo(25),
        endDate: daysFromNow(5),
        status: 'Suspended',
      },
    ]);

    const [aaravActiveSub, aaravOldSub, priyaSub, rohanSub, snehaSub] = subscriptions;

    const bills = await Bill.insertMany([
      {
        customerId: aarav._id,
        subscriptionId: aaravActiveSub._id,
        billNumber: 'INV-2026-1001',
        billDate: daysAgo(2),
        dueDate: daysFromNow(8),
        planAmount: 399,
        additionalCharges: 0,
        amount: 399,
        paymentStatus: 'Pending',
      },
      {
        customerId: aarav._id,
        subscriptionId: aaravOldSub._id,
        billNumber: 'INV-2026-0942',
        billDate: daysAgo(32),
        dueDate: daysAgo(22),
        planAmount: 199,
        additionalCharges: 20,
        amount: 219,
        paymentStatus: 'Paid',
      },
      {
        customerId: priya._id,
        subscriptionId: priyaSub._id,
        billNumber: 'INV-2026-1002',
        billDate: daysAgo(10),
        dueDate: daysFromNow(5),
        planAmount: 799,
        additionalCharges: 0,
        amount: 799,
        paymentStatus: 'Paid',
      },
      {
        customerId: rohan._id,
        subscriptionId: rohanSub._id,
        billNumber: 'INV-2026-1003',
        billDate: daysAgo(5),
        dueDate: daysFromNow(10),
        planAmount: 999,
        additionalCharges: 50,
        amount: 1049,
        paymentStatus: 'Paid',
      },
      {
        customerId: sneha._id,
        subscriptionId: snehaSub._id,
        billNumber: 'INV-2026-0988',
        billDate: daysAgo(20),
        dueDate: daysAgo(5),
        planAmount: 199,
        additionalCharges: 30,
        amount: 229,
        paymentStatus: 'Overdue',
      },
    ]);

    await Payment.insertMany([
      {
        billId: bills[1]._id,
        customerId: aarav._id,
        paymentDate: daysAgo(25),
        amountPaid: 219,
        paymentMethod: 'UPI',
        transactionId: 'TXN-TP-98451201',
        paymentStatus: 'Success',
      },
      {
        billId: bills[2]._id,
        customerId: priya._id,
        paymentDate: daysAgo(8),
        amountPaid: 799,
        paymentMethod: 'Credit Card',
        transactionId: 'TXN-TP-98451202',
        paymentStatus: 'Success',
      },
      {
        billId: bills[3]._id,
        customerId: rohan._id,
        paymentDate: daysAgo(3),
        amountPaid: 1049,
        paymentMethod: 'Net Banking',
        transactionId: 'TXN-TP-98451203',
        paymentStatus: 'Success',
      },
    ]);

    // 7 days of usage data for Aarav's active subscription
    const aaravUsageEntries = [
      { days: 6, data: 1.8, mins: 42, sms: 8 },
      { days: 5, data: 2.1, mins: 55, sms: 12 },
      { days: 4, data: 1.4, mins: 31, sms: 5 },
      { days: 3, data: 2.4, mins: 68, sms: 10 },
      { days: 2, data: 1.9, mins: 44, sms: 7 },
      { days: 1, data: 2.2, mins: 51, sms: 9 },
      { days: 0, data: 1.6, mins: 39, sms: 6 },
    ].map((u) => ({
      subscriptionId: aaravActiveSub._id,
      customerId: aarav._id,
      usageDate: daysAgo(u.days),
      dataUsed: u.data,
      callMinutes: u.mins,
      smsUsed: u.sms,
    }));

    await Usage.insertMany([
      ...aaravUsageEntries,
      {
        subscriptionId: priyaSub._id,
        customerId: priya._id,
        usageDate: daysAgo(1),
        dataUsed: 4.5,
        callMinutes: 120,
        smsUsed: 25,
      },
      {
        subscriptionId: rohanSub._id,
        customerId: rohan._id,
        usageDate: daysAgo(1),
        dataUsed: 8.2,
        callMinutes: 95,
        smsUsed: 40,
      },
    ]);

    await Complaint.insertMany([
      {
        customerId: aarav._id,
        complaintCategory: 'Internet Speed',
        description: '5G download speeds drop below 15 Mbps during evening peak hours in Indiranagar.',
        complaintDate: daysAgo(4),
        status: 'In Progress',
        adminResponse: 'Network engineering team is optimizing tower Sector-14B.',
      },
      {
        customerId: aarav._id,
        complaintCategory: 'Billing Issue',
        description: 'Clarification needed on ₹20 additional charge on last month invoice INV-2026-0942.',
        complaintDate: daysAgo(28),
        status: 'Resolved',
        adminResponse: 'Verified as international SMS pack activation. Receipt updated.',
      },
      {
        customerId: priya._id,
        complaintCategory: 'Network Problem',
        description: 'Frequent call drops inside basement parking area.',
        complaintDate: daysAgo(2),
        status: 'Pending',
        adminResponse: '',
      },
      {
        customerId: sneha._id,
        complaintCategory: 'SIM Card Issue',
        description: 'eSIM activation QR code expired before scanning.',
        complaintDate: daysAgo(1),
        status: 'Pending',
        adminResponse: '',
      },
    ]);

    await Notification.insertMany([
      {
        customerId: aarav._id,
        title: 'New Bill Generated',
        message: 'Your monthly bill INV-2026-1001 for ₹399 has been generated. Due in 8 days.',
        type: 'bill',
        notificationDate: daysAgo(2),
        isRead: false,
      },
      {
        customerId: aarav._id,
        title: 'Complaint Status Updated',
        message: 'Your Internet Speed complaint is now In Progress. Our network team is investigating.',
        type: 'complaint',
        notificationDate: daysAgo(1),
        isRead: false,
      },
      {
        customerId: aarav._id,
        title: 'Subscription Activated',
        message: 'Your Premium Pack (2 GB/day, Unlimited Calls) is active and running on 5G.',
        type: 'subscription',
        notificationDate: daysAgo(18),
        isRead: true,
      },
      {
        customerId: sneha._id,
        title: 'Payment Overdue Reminder',
        message: 'Bill INV-2026-0988 for ₹229 is overdue. Please pay immediately to restore services.',
        type: 'reminder',
        notificationDate: daysAgo(1),
        isRead: false,
      },
    ]);

    await ActivityLog.insertMany([
      {
        actorId: admin._id,
        actorName: admin.customerName,
        actorRole: 'admin',
        action: 'SYSTEM_SEED',
        module: 'System',
        details: 'Initialized TelecomPro database with sample plans, customers, and billing data.',
      },
      {
        actorId: aarav._id,
        actorName: aarav.customerName,
        actorRole: 'customer',
        action: 'SUBSCRIPTION_CREATED',
        module: 'Subscriptions',
        details: 'Subscribed to Premium Pack (Monthly).',
      },
      {
        actorId: rohan._id,
        actorName: rohan.customerName,
        actorRole: 'customer',
        action: 'PAYMENT_COMPLETED',
        module: 'Payments',
        details: 'Paid ₹1049 for bill INV-2026-1003 via Net Banking.',
      },
    ]);

    console.log('TelecomPro database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
