const searchBtn = document.getElementById("searchBtn");

if (searchBtn) {

    searchBtn.addEventListener("click", function () {

        const checkin =
            document.getElementById("checkin").value;

        const checkout =
            document.getElementById("checkout").value;

        const guests =
            document.getElementById("guests").value;


        // Check if dates are selected
        if (!checkin || !checkout) {

            alert(
                "Please select both Check-in and Check-out dates."
            );

            return;
        }


        // Validate dates
        if (checkout <= checkin) {

            alert(
                "Check-out date must be after Check-in date."
            );

            return;
        }


        // Store search information temporarily
        sessionStorage.setItem(
            "checkin",
            checkin
        );

        sessionStorage.setItem(
            "checkout",
            checkout
        );

        sessionStorage.setItem(
            "guests",
            guests
        );


        // Go to rooms page
        window.location.href = "rooms.html";

    });

}


/* =====================================================
   2. ROOM FILTERING
   ===================================================== */

const typeFilters =
    document.querySelectorAll(".typeFilter");

const guestFilters =
    document.querySelectorAll(
        "input[name='guest']"
    );

const filterRooms =
    document.querySelectorAll(".filterRoom");


function applyRoomFilters() {

    if (!filterRooms.length) {
        return;
    }


    // Selected room types
    const selectedTypes =
        [...typeFilters]
        .filter(function (filter) {
            return filter.checked;
        })
        .map(function (filter) {
            return filter.value;
        });


    // Selected guest count
    const selectedGuest =
        [...guestFilters]
        .find(function (filter) {
            return filter.checked;
        });


    const guestValue =
        selectedGuest
            ? selectedGuest.value
            : null;


    let visibleRooms = 0;


    filterRooms.forEach(function (room) {

        const roomType =
            room.dataset.type;

        const roomGuests =
            room.dataset.guests;


        const typeMatch =
            selectedTypes.length === 0 ||
            selectedTypes.includes(roomType);


        const guestMatch =
            !guestValue ||
            roomGuests === guestValue;


        if (typeMatch && guestMatch) {

            room.style.display = "block";

            visibleRooms++;

        } else {

            room.style.display = "none";

        }

    });


    // No result message
    let noResults =
        document.getElementById("noResults");


    if (!noResults) {

        noResults =
            document.createElement("div");

        noResults.id = "noResults";

        noResults.className = "no-results";

        noResults.innerHTML = `
            <h3>No rooms found</h3>
            <p>Try changing your filters.</p>
        `;

        const roomContainer =
            document.getElementById("roomList");

        if (roomContainer) {
            roomContainer.appendChild(noResults);
        }

    }


    if (noResults) {

        noResults.style.display =
            visibleRooms === 0
                ? "block"
                : "none";

    }

}


// Room type filters
typeFilters.forEach(function (filter) {

    filter.addEventListener(
        "change",
        applyRoomFilters
    );

});


// Guest filters
guestFilters.forEach(function (filter) {

    filter.addEventListener(
        "change",
        applyRoomFilters
    );

});


/* =====================================================
   3. CLEAR ROOM FILTERS
   ===================================================== */

const clearFilters =
    document.getElementById("clearFilters");


if (clearFilters) {

    clearFilters.addEventListener(
        "click",
        function () {

            typeFilters.forEach(
                function (filter) {
                    filter.checked = false;
                }
            );


            guestFilters.forEach(
                function (filter) {
                    filter.checked = false;
                }
            );


            applyRoomFilters();

        }
    );

}


/* =====================================================
   4. TESTIMONIAL / REVIEWS SLIDER
   ===================================================== */

const reviews = [

    {
        text:
            "An absolutely wonderful stay. The rooms were beautiful and the staff was extremely helpful.",

        name:
            "— Ananya Sharma"
    },

    {
        text:
            "The Royal Suite was stunning. The booking process was simple and the hotel service was excellent.",

        name:
            "— Rohan Mehta"
    },

    {
        text:
            "Beautiful property, comfortable rooms and amazing hospitality. I would definitely stay here again.",

        name:
            "— Priya Kapoor"
    },

    {
        text:
            "The entire experience was wonderful. The rooms were clean, elegant and very comfortable.",

        name:
            "— Rohan Mehta"
    }

];


let currentReview = 0;


const reviewText =
    document.getElementById("reviewText");

const reviewName =
    document.getElementById("reviewName");


function showReview() {

    if (!reviewText || !reviewName) {
        return;
    }


    reviewText.style.opacity = "0";


    setTimeout(function () {

        reviewText.textContent =
            "“" +
            reviews[currentReview].text +
            "”";


        reviewName.textContent =
            reviews[currentReview].name;


        reviewText.style.opacity = "1";

    }, 200);

}


/* Next Review */

const nextReview =
    document.getElementById(
        "nextReview"
    );


if (nextReview) {

    nextReview.addEventListener(
        "click",
        function () {

            currentReview++;


            if (
                currentReview >=
                reviews.length
            ) {

                currentReview = 0;

            }


            showReview();

        }
    );

}


/* Previous Review */

const prevReview =
    document.getElementById(
        "prevReview"
    );


if (prevReview) {

    prevReview.addEventListener(
        "click",
        function () {

            currentReview--;


            if (currentReview < 0) {

                currentReview =
                    reviews.length - 1;

            }


            showReview();

        }
    );

}


/* =====================================================
   5. AUTO CHANGE REVIEWS
   ===================================================== */

if (reviewText && reviewName) {

    setInterval(function () {

        currentReview++;


        if (
            currentReview >=
            reviews.length
        ) {

            currentReview = 0;

        }


        showReview();

    }, 7000);

}


/* =====================================================
   6. BOOKING DATE VALIDATION
   ===================================================== */

const bookingForm =
    document.getElementById(
        "bookingForm"
    );


if (bookingForm) {

    bookingForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            const checkin =
                document.getElementById(
                    "bookingCheckin"
                ).value;


            const checkout =
                document.getElementById(
                    "bookingCheckout"
                ).value;


            const message =
                document.getElementById(
                    "bookingMessage"
                );


            if (!checkin || !checkout) {

                message.textContent =
                    "Please select your dates.";

                return;

            }


            if (checkout <= checkin) {

                message.textContent =
                    "Check-out date must be after Check-in.";

                return;

            }


            // Save booking dates
            sessionStorage.setItem(
                "bookingCheckin",
                checkin
            );

            sessionStorage.setItem(
                "bookingCheckout",
                checkout
            );


            message.textContent =
                "✓ Booking details accepted. Proceeding to payment...";


            setTimeout(function () {

                window.location.href =
                    "payment.html";

            }, 1000);

        }
    );

}


/* =====================================================
   7. PAYMENT FORM
   ===================================================== */

const paymentForm =
    document.getElementById(
        "paymentForm"
    );


if (paymentForm) {

    paymentForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            const message =
                document.getElementById(
                    "paymentMessage"
                );


            message.textContent =
                "Processing secure payment...";


            setTimeout(function () {

                window.location.href =
                    "confirmation.html";

            }, 1200);

        }
    );

}


/* =====================================================
   8. CANCEL BOOKING
   ===================================================== */

const cancelBooking =
    document.getElementById(
        "cancelBooking"
    );


if (cancelBooking) {

    cancelBooking.addEventListener(
        "click",
        function () {

            const confirmation =
                confirm(
                    "Are you sure you want to cancel this reservation?"
                );


            if (!confirmation) {
                return;
            }


            const message =
                document.getElementById(
                    "cancelMessage"
                );


            if (message) {

                message.textContent =
                    "✓ Reservation cancelled successfully.";

            }


            cancelBooking.textContent =
                "Cancelled";


            cancelBooking.disabled =
                true;


            cancelBooking.style.opacity =
                "0.5";

        }
    );

}


/* =====================================================
   9. REGISTER FORM
   ===================================================== */

const registerForm =
    document.getElementById(
        "registerForm"
    );


if (registerForm) {

    registerForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            const name =
                document.getElementById(
                    "name"
                ).value;


            const email =
                document.getElementById(
                    "email"
                ).value;


            const password =
                document.getElementById(
                    "password"
                ).value;


            const message =
                document.getElementById(
                    "registerMessage"
                );


            if (
                name.trim() === "" ||
                email.trim() === "" ||
                password.trim() === ""
            ) {

                message.textContent =
                    "Please fill all required fields.";

                return;

            }


            message.textContent =
                "✓ Account created successfully!";


            setTimeout(function () {

                window.location.href =
                    "login.html";

            }, 1000);

        }
    );

}


/* =====================================================
   10. LOGIN FORM
   ===================================================== */

const loginForm =
    document.getElementById(
        "loginForm"
    );


if (loginForm) {

    loginForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            const message =
                document.getElementById(
                    "loginMessage"
                );


            message.textContent =
                "✓ Login successful!";


            setTimeout(function () {

                window.location.href =
                    "index.html";

            }, 800);

        }
    );

}


/* =====================================================
   11. PROFILE UPDATE
   ===================================================== */

const profileForm =
    document.getElementById(
        "profileForm"
    );


if (profileForm) {

    profileForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            const message =
                document.getElementById(
                    "profileMessage"
                );


            message.textContent =
                "✓ Profile updated successfully.";

        }
    );

}


/* =====================================================
   12. ADMIN - ADD ROOM
   ===================================================== */

const addRoom =
    document.getElementById(
        "addRoom"
    );


if (addRoom) {

    addRoom.addEventListener(
        "click",
        function () {

            const table =
                document.getElementById(
                    "roomTable"
                );


            const row =
                document.createElement(
                    "tr"
                );


            row.innerHTML = `

                <td>406</td>

                <td>Deluxe</td>

                <td>₹5,499</td>

                <td>
                    <span class="status">
                        Available
                    </span>
                </td>

                <td>
                    <button>Edit</button>
                </td>

            `;


            table.appendChild(row);


            alert(
                "New room added successfully!"
            );

        }
    );

}


/* =====================================================
   13. LOAD SAVED SEARCH DATA
   ===================================================== */

const savedCheckin =
    sessionStorage.getItem(
        "checkin"
    );

const savedCheckout =
    sessionStorage.getItem(
        "checkout"
    );


const bookingCheckin =
    document.getElementById(
        "bookingCheckin"
    );

const bookingCheckout =
    document.getElementById(
        "bookingCheckout"
    );


if (
    bookingCheckin &&
    savedCheckin
) {

    bookingCheckin.value =
        savedCheckin;

}


if (
    bookingCheckout &&
    savedCheckout
) {

    bookingCheckout.value =
        savedCheckout;

}


/* =====================================================
   14. CURRENT YEAR IN FOOTER
   ===================================================== */

const yearElements =
    document.querySelectorAll(
        ".current-year"
    );


yearElements.forEach(
    function (element) {

        element.textContent =
            new Date().getFullYear();

    }
);
