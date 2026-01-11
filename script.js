const scriptURL = "https://script.google.com/macros/s/AKfycbzkWLRhhsRuqc10YDw80b_7rIgXaTCIIxZqxdkCnPaZJBfLNbGstBxcxeMnr_w0mz7r/exec";
let localInventory = [];
let dropdownData = {};

// 1. Navigation
function showPage(pageId) {
    document.querySelectorAll('.erp-section').forEach(s => s.style.display = 'none');
    document.getElementById(pageId).style.display = 'block';
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    if (event && event.currentTarget) event.currentTarget.classList.add('active');
}

// 2. Fetch Data & Fill Lists
async function loadAllData() {
    try {
        const res = await fetch(scriptURL);
        const json = await res.json();
        localInventory = json.inventory;
        dropdownData = json.dropdowns;
        
        fillDatalist('itemsList', dropdownData.items);
        fillDatalist('uomList', dropdownData.uoms);
        fillDatalist('supplierList', dropdownData.suppliers);
        fillDatalist('userList', dropdownData.users);
        
        renderTable();
    } catch (err) { console.error("Load failed", err); }
}

function fillDatalist(id, dataArray) {
    const list = document.getElementById(id);
    if (!list) return;
    list.innerHTML = "";
    dataArray.forEach(val => {
        let opt = document.createElement('option');
        opt.value = val;
        list.appendChild(opt);
    });
}

function renderTable() {
    const container = document.getElementById('inventoryList');
    let html = `<table class="inventory-table"><thead><tr><th>Item</th><th>Stock</th></tr></thead><tbody>`;
    localInventory.forEach(row => {
        html += `<tr><td>${row.item}</td><td>${row.balance}</td></tr>`;
    });
    container.innerHTML = html + `</tbody></table>`;
}

// 3. Form Submissions
document.getElementById('inwardForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('inwardSubmitBtn');
    const loader = document.getElementById('inwardLoader');
    const text = document.getElementById('inwardBtnText');

    btn.disabled = true;
    loader.style.display = "block";
    text.innerText = "Syncing...";

    const payload = {
        slipNo: document.getElementById('slipNo').value,
        slipDate: document.getElementById('slipDate').value,
        item: document.getElementById('inwardItem').value,
        lotNo: document.getElementById('lotNo').value,
        uom: document.getElementById('inwardUom').value,
        qty: Number(document.getElementById('inwardQty').value),
        unitPrice: document.getElementById('unitPrice').value,
        supplier: document.getElementById('supplier').value,
        expiryDate: document.getElementById('expiryDate').value,
        receivedBy: document.getElementById('receivedBy').value
    };

    try {
        const response = await fetch(scriptURL, { method: 'POST', body: JSON.stringify(payload) });
        const grn = await response.text();
        alert("Success! Generated " + grn);
        location.reload(); 
    } catch (err) {
        alert("Error!");
        btn.disabled = false;
        loader.style.display = "none";
    }
});

// Outward Submit (Simplified)
document.getElementById('outwardForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const payload = {
        type: 'OUTWARD',
        item: document.getElementById('outwardItem').value,
        qty: document.getElementById('outwardQty').value
    };
    fetch(scriptURL, { method: 'POST', mode: 'no-cors', body: JSON.stringify(payload) })
        .then(() => { alert("Outward Submitted!"); location.reload(); });
});

window.onload = loadAllData;