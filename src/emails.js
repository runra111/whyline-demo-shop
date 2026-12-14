const price = (amount) => `${amount.toLocaleString('en-US')} KZT`;

export function confirmationEmail(order) {
  const lines = order.lines.map(
    (line) => `  ${line.name} x ${line.quantity}: ${price(line.total)}`,
  );
  return {
    to: order.email,
    subject: 'Your Northwind Shop order',
    text: [
      'Thank you for your order.',
      '',
      ...lines,
      '',
      `Total: ${price(order.total)}`,
      `Order id: ${order.id}`,
    ].join('\n'),
  };
}

// The demo shop has no mail server, it prints the email instead.
export async function sendEmail(email) {
  console.log(`Email to ${email.to}: ${email.subject}\n${email.text}`);
}
