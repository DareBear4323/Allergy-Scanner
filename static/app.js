const allergyMap = {
    milk: ["milk", "casein", "whey", "lactose", "milk powder"],
    peanut: ["peanut", "groundnut", "arachis"],
    soy: ["soy", "soya", "soybean"],
    gluten: ["wheat", "barley", "rye", "gluten"],
    egg: ["egg", "albumin"]
};

function checkSafety(ingredients, allergies) {
    let found = [];

    for (let allergy of allergies) {
        allergy = allergy.trim().toLowerCase();

        let terms = allergyMap[allergy] || [allergy];

        for (let term of terms) {
            if (ingredients.includes(term)) {
                found.push(term);
            }
        }
    }

    return found;
}

async function lookupProduct() {
    const barcode = document.getElementById("barcode").value;
    const allergies = document.getElementById("allergies").value
        .split(",")
        .map(a => a.trim().toLowerCase());

    const res = await fetch(`/product/${barcode}`);
    const data = await res.json();

    if (data.error) {
        document.getElementById("result").innerText = "Product not found";
        return;
    }

    const ingredients = (data.ingredients || "").toLowerCase();

    document.getElementById("productName").innerText = data.name;
    document.getElementById("ingredients").innerText = data.ingredients;

    const found = checkSafety(ingredients, allergies);

    if (found.length === 0) {
        document.getElementById("result").innerHTML =
            "<span class='safe'>✅ SAFE</span>";
    } else {
        document.getElementById("result").innerHTML =
            "<span class='danger'>❌ NOT SAFE</span><br>Found: " + found.join(", ");
    }
}