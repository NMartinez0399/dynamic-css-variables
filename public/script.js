const form = document.querySelector("form");
const uInput = document.getElementById("username");
const pInput = document.getElementById("password");
const resultDiv = document.getElementById("result");

// --- helper Functions ---

function clearForm() {
    form.reset(); 
    removeSpaceWarning();
    
    // reset styling classes
    uInput.classList.remove("has-spaces", "invalid-cred");
    pInput.classList.remove("has-spaces", "invalid-cred");
    
    hideResult();
}

function hideResult() {
    resultDiv.className = "";
    resultDiv.style.display = "none";
    resultDiv.textContent = "";
}

function showResult(message, type) {
    hideResult();
    resultDiv.textContent = message;
    
    // map logical types to CSS classes defined in style.css
    let cssClass = 'error'; // default
    if (type === 'success') cssClass = 'success';
    if (type === 'warning') cssClass = 'warning';
    
    resultDiv.className = cssClass;
    resultDiv.style.display = "block";
}

function hasSpaces(value) {
    return /\s/.test(value);
}

function removeSpaceWarning() {
    uInput.classList.remove("has-spaces");
    pInput.classList.remove("has-spaces");
}

function addSpaceWarning(input, label) {
    input.classList.add("has-spaces");
    return `${label} contains spaces`;
}

// real-time validation for spaces only
function validateforSpaces() {
    const uValue = uInput.value;
    const pValue = pInput.value;

    removeSpaceWarning();
    
    // clear "invalid cred" state when user starts typing again
    uInput.classList.remove("invalid-cred");
    pInput.classList.remove("invalid-cred");

    let warnings = [];

    if (uValue.length > 0 && hasSpaces(uValue)) {
        warnings.push(addSpaceWarning(uInput, "Username"));
    }

    if (pValue.length > 0 && hasSpaces(pValue)) {
        warnings.push(addSpaceWarning(pInput, "Password"));
    }

    if (warnings.length > 0) {
        showResult(warnings.join(". "), "warning");
    } else {
        hideResult(); 
    }
}

// --- main Event Listener ---

form.addEventListener("submit", async function(e) {
    e.preventDefault();
    
    const username = uInput.value.trim();
    const password = pInput.value.trim();

    // 1. client-side validation: Check for spaces first
    if (hasSpaces(username) || hasSpaces(password)) {
        validateforSpaces(); // this will show the warning message and add yellow borders
        return; // stop execution, don't send to server
    }

    // 2. disable button to prevent double submission
    const submitBtn = document.getElementById("loginBtn");
    const originalBtnText = submitBtn.innerText;
    submitBtn.disabled = true;
    submitBtn.innerText = "Logging in...";

    try {
        // send data to backend
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        // parse JSON response
        const data = await response.json();

        if (data.success) {
            // success: Show message, save token
            showResult("Login Successful!", "success");
            
            // save JWT token for future authenticated requests
            localStorage.setItem('authToken', data.token);
            console.log('Token stored successfully:', data.token);
            
            // optional: You could redirect here or enable protected UI elements
            // window.location.href = '/dashboard'; 

        } else {
            // backend returned an error (Invalid creds, missing fields, etc.)
            // use the generic error message from the backend
            showResult(data.error || "Invalid username or password", "error");
            
            // highlight both fields as invalid since the server gave a generic message
            uInput.classList.add("invalid-cred");
            pInput.classList.add("invalid-cred");
        }

    } catch (err) {
        // network error (server down, CORS issue, etc.)
        console.error("Network Error:", err);
        showResult("Connection failed. Please try again.", "error");
    } finally {
        // re-enable button regardless of outcome
        submitBtn.disabled = false;
        submitBtn.innerText = originalBtnText;
    }
});

// attach listeners for real-time input validation
uInput.addEventListener("input", validateforSpaces);
pInput.addEventListener("input", validateforSpaces);

// expose clearForm globally so onClick works in HTML
window.clearForm = clearForm;