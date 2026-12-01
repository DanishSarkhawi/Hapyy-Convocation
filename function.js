
const book = document.getElementById("book");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const pageNumber = document.getElementById("pageNumber");
const backgroundMusic = document.getElementById("backgroundMusic");

backgroundMusic.volume = 0.3;

let sheets = Array.from(document.querySelectorAll(".sheet"));

let currentPage = 0;
let isAnimating = false;

const animationDuration = 1100;
const initialMemoryPages = 3;

// ============================
// PAGE NAVIGATION
// ============================

function updateStacking() {
    sheets.forEach((sheet, index) => {
        if (index < currentPage) {
            sheet.style.zIndex = index + 1;
        } else {
            sheet.style.zIndex = sheets.length - index;
        }
    });
}

function updateNavigation() {
    prevBtn.disabled = currentPage === 0;
    nextBtn.disabled = currentPage >= sheets.length;

    const memoryPageCount = sheets.length - 1;

    pageNumber.textContent =
        currentPage === 0
            ? "Cover"
            : `Page ${Math.min(currentPage, memoryPageCount)} of ${memoryPageCount}`;
}

function nextPage() {
    if (isAnimating || currentPage >= sheets.length) {
        return;
    }

    isAnimating = true;

    if (currentPage === 0) {
        backgroundMusic.play().catch(error => {
            console.log("Music playback was blocked:", error);
        });

        book.classList.add("open");
    }

    const sheet = sheets[currentPage];

    sheet.style.zIndex = sheets.length + 1;
    sheet.classList.add("flipped");

    currentPage++;

    updateNavigation();

    setTimeout(() => {
        updateStacking();
        isAnimating = false;
    }, animationDuration);
}

function previousPage() {
    // Refresh the page list
    sheets = Array.from(document.querySelectorAll(".sheet"));

    if (isAnimating || currentPage <= 0) {
        return;
    }

    isAnimating = true;

    currentPage--;

    const sheet = sheets[currentPage];

    sheet.style.zIndex = sheets.length + 1;
    sheet.classList.remove("flipped");

    if (currentPage === 0) {
        book.classList.remove("open");
    }

    updateNavigation();

    setTimeout(() => {
        updateStacking();
        isAnimating = false;
    }, animationDuration);
}



nextBtn.addEventListener("click", nextPage);
prevBtn.addEventListener("click", previousPage);


// ============================
// PHOTO UPLOADS
// ============================

function setupUpload(number) {
    const input = document.getElementById(`upload${number}`);
    const image = document.getElementById(`image${number}`);

    if (!input || !image) return;

    const key = `memoryImage${number}`;

    // Load saved image
    const saved = localStorage.getItem(key);

    if (saved) {
        image.src = saved;
    }

    // Upload new image
    input.addEventListener("change", () => {
        const file = input.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select an image.");
            input.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            image.src = reader.result;

            try {
                localStorage.setItem(key, reader.result);
            } catch (error) {
                alert("Image is too large to save. Try a smaller image.");
            }

            // Allows selecting the same image again
            input.value = "";
        };

        reader.readAsDataURL(file);
    });
}


// ============================
// EDITABLE TEXT
// ============================

function setupEditableText() {
    const editableTexts = document.querySelectorAll("[data-editable]");

    editableTexts.forEach(element => {

        // Prevent duplicate listeners
        if (element.dataset.initialized === "true") {
            return;
        }

        element.dataset.initialized = "true";

        const key = `memoryText_${element.dataset.editable}`;

        const saved = localStorage.getItem(key);

        if (saved !== null) {
            element.textContent = saved;
        }

        element.addEventListener("input", () => {
            localStorage.setItem(key, element.textContent);
        });

    });
}


// ============================
// CREATE NEW MEMORY PAGE
// ============================

function createMemoryPage(number) {
    const sheet = document.createElement("div");

    sheet.className = "sheet memory-sheet";

    sheet.innerHTML = `
        <div class="sheet-front">

            <h2 data-editable="chapter${number}-title"
                contenteditable="true">
                Chapter ${number}: New Memory
            </h2>

            <figure>
                <img id="image${number}" alt="Memory ${number}">

                <figcaption
                    data-editable="caption${number}"
                    contenteditable="true">
                    Our memory ❤️
                </figcaption>
            </figure>

            <div class="photo-controls">
                <label for="upload${number}" class="edit-photo-btn">
                    ✏️ Edit Picture
                </label>

                <input type="file"
                    id="upload${number}"
                    accept="image/*">
            </div>

        </div>

        <div class="sheet-back">

            <h2 data-editable="chapter${number}-back-title"
                contenteditable="true">
                Chapter ${number} ❤️
            </h2>

            <p data-editable="chapter${number}-back-text"
                contenteditable="true">
                Write your memory here...
            </p>

            <button class="add-page-btn" type="button">
                ➕ Add New Page
            </button>

        </div>
    `;

    return sheet;
}


// ============================
// ADD PAGE BUTTON
// ============================

function updateAddPageButton() {
    // Remove buttons from all previous pages
    sheets.forEach(sheet => {
        const button = sheet.querySelector(".add-page-btn");

        if (button  ) {
            button.remove();
        }
       const deleteButton = sheet.querySelector(".delete-page-btn");
       
       if(deleteButton){
        deleteButton.remove();
       }
    });

    // Add button only to the final memory page
    const lastSheet = sheets[sheets.length - 1];

    if (!lastSheet || lastSheet.classList.contains("cover-sheet")) {
        return;
    }

    const backPage = lastSheet.querySelector(".sheet-back");

    if (!backPage) return;

    const button = document.createElement("button");

    button.className = "add-page-btn";
    button.type = "button";
    button.textContent = "➕ Add New Page";

    button.addEventListener("click", addNewPage);

    backPage.appendChild(button);

    // Delete last page button
const deleteButton = document.createElement("button");

deleteButton.className = "delete-page-btn";
deleteButton.type = "button";
deleteButton.textContent = "🗑️ Delete Last Page";
deleteButton.addEventListener("click", deleteLastPage);

backPage.appendChild(deleteButton);
}


function deleteLastPage() {

    // Keep at least the original 3 memory pages
    if (sheets.length <= 4) {
        alert("You cannot delete the original pages.");
        return;
    }

    const confirmDelete = confirm(
        "Are you sure you want to delete the last memory page?"
    );

    if (!confirmDelete) return;

    const lastSheet = sheets[sheets.length - 1];
    const deletedPageNumber = sheets.length - 1;

    // Remove saved picture
    localStorage.removeItem(`memoryImage${deletedPageNumber}`);

    // Remove saved text
    localStorage.removeItem(`memoryText_chapter${deletedPageNumber}-title`);
    localStorage.removeItem(`memoryText_caption${deletedPageNumber}`);
    localStorage.removeItem(`memoryText_chapter${deletedPageNumber}-back-title`);
    localStorage.removeItem(`memoryText_chapter${deletedPageNumber}-back-text`);

    // Remove page from book
    lastSheet.remove();

    // Refresh page list
    sheets = Array.from(book.querySelectorAll(".sheet"));

    // Save the updated page count
    localStorage.setItem("memoryPageCount", sheets.length - 1);

    // Correct current page position
    if (currentPage > sheets.length) {
        currentPage = sheets.length;
    }

    // Update everything
    updateStacking();
    updateNavigation();
    updateAddPageButton();
}

// ============================
// ADD NEW PAGE FUNCTION
// ============================

function addNewPage() {
    const memoryPageCount = sheets.length - 1;

    const newPageNumber = memoryPageCount + 1;

    // Create new page
    const newSheet = createMemoryPage(newPageNumber);

    book.appendChild(newSheet);

    // Update sheet list
    sheets = Array.from(book.querySelectorAll(".sheet"));

    // Set up new page's image upload
    setupUpload(newPageNumber);

    // Set up new page's editable text
    setupEditableText();

    // Save number of pages
    localStorage.setItem("memoryPageCount", memoryPageCount + 1);

    // Move Add Page button to the newest page
    updateAddPageButton();

    // Update book
    updateStacking();
    updateNavigation();

    alert("New memory page added! ❤️");
}


// ============================
// LOAD SAVED EXTRA PAGES
// ============================

function loadExtraPages() {
    const savedPageCount = Number(
        localStorage.getItem("memoryPageCount")
    ) || initialMemoryPages;

    // Existing HTML already contains 3 memory pages
    for (let number = initialMemoryPages + 1;
         number <= savedPageCount;
         number++) {

        const newSheet = createMemoryPage(number);

        book.appendChild(newSheet);
    }

    sheets = Array.from(book.querySelectorAll(".sheet"));
}


// ============================
// INITIALIZE BOOK
// ============================

// Load previously created pages
loadExtraPages();

// Setup image uploads for every memory page
for (let number = 1; number <= sheets.length - 1; number++) {
    setupUpload(number);
}

// Setup editable text
setupEditableText();

// Setup Add Page button
updateAddPageButton();

// Initialize navigation and stacking
updateStacking();
updateNavigation();
