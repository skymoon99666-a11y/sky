let cart = [];
let itemsList = [];

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    // Set Date
    const dateEl = document.getElementById('billDate');
    if(dateEl) dateEl.innerText = new Date().toLocaleDateString();
    
    // Fetch Items
    try {
        const res = await fetch('/api/items');
        const data = await res.json();
        itemsList = data.data;
        
        const select = document.getElementById('itemSelect');
        if(select) {
            itemsList.forEach(item => {
                const option = document.createElement('option');
                option.value = item.id;
                option.text = `${item.name} - ₹${item.price}`;
                select.appendChild(option);
            });
        }
    } catch (e) { console.error("Error loading items"); }
});

// Real-time Sync Inputs to Bill Preview
const inputs = ['custName', 'vehicleNo', 'assignPerson'];
inputs.forEach(id => {
    const el = document.getElementById(id);
    if(el) {
        el.addEventListener('input', (e) => {
            const targetId = id === 'custName' ? 'billCustName' : 
                             id === 'vehicleNo' ? 'billVehicle' : 'billAgent';
            const val = e.target.value;
            document.getElementById(targetId).innerText = val ? val : '---';
        });
    }
});

function addToCart() {
    const select = document.getElementById('itemSelect');
    const qtyInput = document.getElementById('qty');
    const itemId = parseInt(select.value);
    const item = itemsList.find(i => i.id === itemId);
    const qty = parseInt(qtyInput.value);

    if (qty > 0 && item) {
        cart.push({ ...item, qty, total: item.price * qty });
        renderCart();
    }
}

function renderCart() {
    const tbody = document.getElementById('cartTableBody');
    let grandTotal = 0;
    
    tbody.innerHTML = cart.map((item, index) => {
        grandTotal += item.total;
        return `
            <tr>
                <td class="py-2 px-2">${item.name}</td>
                <td class="py-2 px-2 text-center">${item.qty}</td>
                <td class="py-2 px-2 text-right">₹${item.price}</td>
                <td class="py-2 px-2 text-right font-medium">₹${item.total}</td>
            </tr>
        `;
    }).join('');

    document.getElementById('grandTotal').innerText = `₹${grandTotal.toFixed(2)}`;
}

async function generateBill() {
    const customer_name = document.getElementById('custName').value;
    const vehicle_number = document.getElementById('vehicleNo').value;
    const assigning_person = document.getElementById('assignPerson').value;
    
    if(!customer_name || cart.length === 0) {
        alert("Please fill customer details and add at least one item.");
        return;
    }

    const total_amount = cart.reduce((sum, item) => sum + item.total, 0);

    // Save to Database
    const res = await fetch('/api/bills', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
            customer_name,
            vehicle_number,
            assigning_person,
            total_amount,
            items: cart
        })
    });

    if(res.ok) {
        window.print();
        setTimeout(() => {
            if(confirm("Bill saved successfully. Create new bill?")) {
                location.reload();
            }
        }, 1000);
    } else {
        alert("Error saving bill to database.");
    }
}