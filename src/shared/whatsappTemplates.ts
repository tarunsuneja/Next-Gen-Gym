export const defaultWhatsAppTemplates = {
  extension: "Hello {memberName},\nYour membership at {gymName} has been extended.\nPlan: {planName}\nValid: {startDate} to {endDate}\nPayment received: {amount}\nPayment date: {paymentDate}\nReceipt: {receipt}\nThank you for continuing with us!",
  expiry: "Hello {memberName},\nYour {planName} membership at {gymName} expired on {endDate}.\nPlease contact us to purchase your next membership. We look forward to seeing you again!",
  welcome: "Welcome to {gymName}, {memberName}!\nYour registration is complete.{membershipDetails}\nWe're happy to have you with us!",
  receipt: "Hello {memberName},\n{gymName} has received your payment of {amount}.\nReceipt: {receipt}\nDate: {paymentDate}\nPayment method: {paymentMethod}{referenceDetails}{membershipDetails}\nThank you!",
  due: "Hello {memberName},\nA friendly reminder from {gymName}: your pending membership fee is {amount}.{dueDateDetails}\nPlease contact the gym to complete your payment. If you have already paid, please let us know. Thank you!",
  birthday: "Happy Birthday, {memberName}! Wishing you a wonderful year of health, strength and happiness. Best wishes from {gymName}!",
};
