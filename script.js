const cart = [];

function addToCart(name, price) {
  const item = cart.find(product => product.name === name);
  if (item) item.quantity += 1;
  else cart.push({ name, price, quantity: 1 });
  renderCart();
  document.getElementById('cart').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function changeQuantity(name, change) {
  const item = cart.find(product => product.name === name);
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) {
    const index = cart.findIndex(product => product.name === name);
    cart.splice(index, 1);
  }
  renderCart();
}

function renderCart() {
  const container = document.getElementById('cartItems');
  const totalElement = document.getElementById('cartTotal');
  const countElement = document.getElementById('cartCount');
  container.innerHTML = '';

  let total = 0;
  let count = 0;

  if (cart.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-cart';
    empty.textContent = 'Your cart is empty. Add something delicious from our menu!';
    container.appendChild(empty);
  }

  cart.forEach(item => {
    const subtotal = item.price * item.quantity;
    total += subtotal;
    count += item.quantity;

    const row = document.createElement('div');
    row.className = 'cart-row';

    const details = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = item.name;
    const price = document.createElement('small');
    price.textContent = `Rs. ${subtotal}`;
    details.append(name, price);

    const controls = document.createElement('div');
    controls.className = 'quantity';

    const minus = document.createElement('button');
    minus.type = 'button';
    minus.textContent = '−';
    minus.setAttribute('aria-label', `Remove one ${item.name}`);
    minus.addEventListener('click', () => changeQuantity(item.name, -1));

    const qty = document.createElement('span');
    qty.textContent = item.quantity;

    const plus = document.createElement('button');
    plus.type = 'button';
    plus.textContent = '+';
    plus.setAttribute('aria-label', `Add one ${item.name}`);
    plus.addEventListener('click', () => changeQuantity(item.name, 1));

    controls.append(minus, qty, plus);
    row.append(details, controls);
    container.appendChild(row);
  });

  totalElement.textContent = total.toLocaleString('en-PK');
  countElement.textContent = count;
}

document.getElementById('orderForm').addEventListener('submit', function(event) {
  event.preventDefault();

  if (cart.length === 0) {
    alert('Please add at least one item to your cart before placing an order.');
    document.getElementById('menu').scrollIntoView({ behavior: 'smooth' });
    return;
  }

  const formData = new FormData(this);
  const customer = {
    name: formData.get('name').trim(),
    phone: formData.get('phone').trim(),
    address: formData.get('address').trim(),
    notes: formData.get('notes').trim()
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const confirmation = document.getElementById('orderConfirmation');
  const orderNumber = 'CC-' + Date.now().toString().slice(-6);

  const heading = document.createElement('h3');
  heading.textContent = 'Thank you! Your order summary is ready.';
  const orderId = document.createElement('p');
  orderId.textContent = `Order reference: ${orderNumber}`;
  const customerLine = document.createElement('p');
  customerLine.textContent = `Name: ${customer.name} | Phone: ${customer.phone}`;
  const addressLine = document.createElement('p');
  addressLine.textContent = `Address: ${customer.address}`;
  const itemsLine = document.createElement('p');
  itemsLine.textContent = 'Items: ' + cart.map(item => `${item.name} × ${item.quantity}`).join(', ');
  const totalLine = document.createElement('p');
  totalLine.textContent = `Total: Rs. ${total.toLocaleString('en-PK')}`;
  confirmation.replaceChildren(heading, orderId, customerLine, addressLine, itemsLine, totalLine);

  if (customer.notes) {
    const notesLine = document.createElement('p');
    notesLine.textContent = `Notes: ${customer.notes}`;
    confirmation.appendChild(notesLine);
  }

  const note = document.createElement('p');
  note.textContent = 'Demo only: this order has not been sent to a cafe or saved on a server.';
  confirmation.appendChild(note);
  confirmation.hidden = false;
  confirmation.scrollIntoView({ behavior: 'smooth', block: 'center' });

  cart.length = 0;
  renderCart();
  this.reset();
});
