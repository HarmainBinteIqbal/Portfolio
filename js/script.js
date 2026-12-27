// ===== 1. PHONE MENU =====

// Finds the menu button and the links
const menuBtn = document.querySelector(".menu-btn");
const navLinks = document.querySelector(".nav-links");

// Opens or closes the menu when the button is clicked
menuBtn.addEventListener("click", function () {
  const isOpen = navLinks.classList.toggle("open");
  // Tells screen readers if the menu is open
  menuBtn.setAttribute("aria-expanded", isOpen);
});


// ===== 2. BUTTON RIPPLE =====

// Finds every button that should have a ripple
const buttons = document.querySelectorAll(".btn, .menu-btn");

// Adds the ripple effect to each button
buttons.forEach(function (button) {
  button.addEventListener("pointerdown", function (event) {
    // Gets the button's position on the screen
    const box = button.getBoundingClientRect();

    // Creates the small circle
    const circle = document.createElement("span");
    circle.classList.add("ripple");

    // Puts the circle where you pressed
    circle.style.left = event.clientX - box.left + "px";
    circle.style.top = event.clientY - box.top + "px";
    button.appendChild(circle);

    // Removes the circle when the animation ends
    circle.addEventListener("animationend", function () {
      circle.remove();
    });
  });
});


// ===== 3. BACK TO TOP =====

// Finds the back-to-top button
const toTopBtn = document.querySelector(".to-top");

// Shows the button after scrolling down 200px
window.addEventListener("scroll", function () {
  toTopBtn.classList.toggle("show", window.scrollY > 200);
});

// Goes back to the top when clicked
toTopBtn.addEventListener("click", function () {
  window.scrollTo(0, 0);
});


// ========== 4. CONTACT FORM ==========

// Your Formspree link goes between the quotes
const FORM_LINK = "";

// Finds the form (only the Contact page has one)
const contactForm = document.querySelector("#contact-form");

// Shows an error below a box, or clears it when the message is empty
function showError(box, message) {
  document.querySelector("#" + box.id + "-error").textContent = message;
  box.setAttribute("aria-invalid", message !== "");
}

// Checks one box and returns true if it is correct
function checkBox(box) {
  const value = box.value.trim();
  let message = "";

  // Checks if the box is empty
  if (value === "") {
    const emptyMessages = {
      name: "Please enter your name.",
      email: "Please enter your email.",
      subject: "Please choose one option.",
      message: "Please write a short message."
    };
    message = emptyMessages[box.id];
  // Checks if the email looks like name@site.com
  } else if (box.id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    message = "Please enter a valid email, like name@example.com.";
  }

  showError(box, message);
  return message === "";
}

// Runs only on the Contact page
if (contactForm) {
  const boxes = contactForm.querySelectorAll("input, select, textarea");
  const statusText = document.querySelector("#form-status");
  const sendBtn = document.querySelector("#send-btn");

  // Removes the error as soon as the person fixes it
  boxes.forEach(function (box) {
    box.addEventListener("input", function () {
      if (box.getAttribute("aria-invalid") === "true") {
        checkBox(box);
      }
    });
  });

  // Runs when the Send button is clicked
  contactForm.addEventListener("submit", async function (event) {
    // Stops the page from reloading, so the typed text stays
    event.preventDefault();
    statusText.textContent = "";

    // Checks every box and keeps the ones with mistakes
    const wrongBoxes = Array.from(boxes).filter(function (box) {
      return !checkBox(box);
    });

    // Moves to the first mistake and stops here
    if (wrongBoxes.length > 0) {
      wrongBoxes[0].focus();
      return;
    }

    // Tells the truth if the form is not connected yet
    if (FORM_LINK === "") {
      statusText.textContent = "This form is not connected yet, so your message was not sent. Please email me at harmainreshileo@gmail.com.";
      return;
    }

    // Shows that the message is being sent
    sendBtn.disabled = true;
    sendBtn.textContent = "Sending...";

    try {
      // Sends the message to Formspree
      const answer = await fetch(FORM_LINK, {
        method: "POST",
        body: new FormData(contactForm),
        headers: { Accept: "application/json" }
      });

      // If Formspree did not accept it, go to "catch"
      if (!answer.ok) {
        throw new Error("Message not accepted");
      }

      // Success: thank the person and empty the form
      statusText.textContent = "Thank you! Your message has been sent. I'll reply by email.";
      contactForm.reset();
    } catch (error) {
      // Problem: keep the text and give another way
      statusText.textContent = "Sorry, your message was not sent. Please try again, or email me at harmainreshileo@gmail.com.";
    }

    // Makes the button ready again
    sendBtn.disabled = false;
    sendBtn.textContent = "Send Message";
  });
}


// ========== 5. PROJECT FILTERS ==========

// Finds the filter buttons, search box and project cards
const filterBtns = document.querySelectorAll(".filter-btn");
const searchBox = document.querySelector("#search");
const projects = document.querySelectorAll(".project");
const projectGroups = document.querySelectorAll(".project-group");
const filterResult = document.querySelector("#filter-result");

// Remembers which filter is chosen
let chosenFilter = "all";

// Shows only the projects that match the filter and the search
function showProjects() {
  const searchText = searchBox.value.trim().toLowerCase();
  let count = 0;

  projects.forEach(function (project) {
    // Checks the project type, like "seo" or "ai-app"
    const types = project.dataset.type.split(" ");
    const matchesFilter = chosenFilter === "all" || types.includes(chosenFilter);

    // Checks if the card contains the searched words
    const matchesSearch = project.textContent.toLowerCase().includes(searchText);

    // Hides the card if it does not match both
    project.hidden = !(matchesFilter && matchesSearch);
    if (!project.hidden) {
      count = count + 1;
    }
  });

  // Hides a whole section when all its cards are hidden
  projectGroups.forEach(function (group) {
    group.hidden = group.querySelector(".project:not([hidden])") === null;
  });

  // Tells the visitor how many projects were found
  if (count === 0) {
    filterResult.textContent = "No projects found. Try another word or choose All.";
  } else {
    filterResult.textContent = "Showing " + count + " of " + projects.length + " projects";
  }
}

// Runs only on the Projects page
if (searchBox) {
  // Changes the filter when a button is clicked
  filterBtns.forEach(function (button) {
    button.addEventListener("click", function () {
      chosenFilter = button.dataset.filter;

      // Marks only the clicked button as chosen
      filterBtns.forEach(function (other) {
        other.setAttribute("aria-pressed", other === button);
      });

      // "All" also clears the search box
      if (chosenFilter === "all") {
        searchBox.value = "";
      }
      showProjects();
    });
  });

  // Searches while the visitor types
  searchBox.addEventListener("input", showProjects);

  // Shows the number of projects when the page opens
  showProjects();
}