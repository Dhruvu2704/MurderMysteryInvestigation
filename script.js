
const suspects = [
    {
        id: "evelyn",
        name: "Evelyn Whitmore",
        role: "Arthur's wife",
        image: "assets/characters/evelyn.jpg",
        short: "She was upset about Arthur changing his will.",
        more: "Evelyn says she was on a phone call in the conservatory. She admits that her marriage to Arthur was not happy."
    },
    {
        id: "clara",
        name: "Clara Whitmore",
        role: "Arthur's daughter",
        image: "assets/characters/clara.jpg",
        short: "She argued with Arthur before dinner.",
        more: "Clara says she was talking to a guest in the hallway. She was angry because Arthur refused to support her new studio."
    },
    {
        id: "margaret",
        name: "Margaret Bell",
        role: "Family solicitor",
        image: "assets/characters/margaret.jpg",
        short: "She knew about Arthur's money records.",
        more: "Margaret says she was in the study. She had found problems in the company accounts and kept a copy of the records."
    },
    {
        id: "julian",
        name: "Julian Cross",
        role: "Arthur's business partner",
        image: "assets/characters/julian.jpg",
        short: "He says he was in the kitchen.",
        more: "Julian says he never touched Arthur's drink. Arthur had discovered missing company money that Julian was hiding."
    }
];

const rooms = [
    {
        id: "dining",
        name: "Dining Room",
        image: "assets/rooms/dining.jpg",
        desc: "Arthur was found here. Look near his chair and the fireplace.",
        clues: [
            {
                id: "broken-glass",
                name: "Broken glass",
                image: "assets/evidence/broken-glass.jpg",
                description: "A strange dark stain was found on the glass. It may be from the poison."
            },
            {
                id: "torn-letter",
                name: "Burned letter",
                image: "assets/evidence/torn-letter.jpg",
                description: "The letter says the missing money leads to J.C. Those are Julian Cross's initials."
            },
            {
                id: "fingerprint",
                name: "Fingerprint on the bottle",
                image: "assets/evidence/fingerprint.jpg",
                description: "The fingerprint belongs to Julian. He said he never touched the bottle."
            }
        ]
    },
    {
        id: "kitchen",
        name: "Kitchen",
        image: "assets/rooms/kitchen.jpg",
        desc: "The food and drinks were prepared here.",
        clues: [
            {
                id: "herbal-vial",
                name: "Small empty bottle",
                image: "assets/evidence/herbal-vial.jpg",
                description: "A strange liquid in this bottle matches the stain on the broken glass."
            },
            {
                id: "kitchen-ledger",
                name: "Kitchen time record",
                image: "assets/evidence/service-record.jpg",
                description: "The record shows Julian went back to the dining room at 8:12. He said he stayed in the kitchen."
            }
        ]
    },
    {
        id: "hallway",
        name: "Hallway",
        image: "assets/rooms/hallway.jpg",
        desc: "People used this hall to move between rooms.",
        clues: [
            {
                id: "shoe-mark",
                name: "Shoe mark",
                image: "assets/evidence/shoe-mark.jpg",
                description: "The shoe mark matches Julian's shoes."
            },
            {
                id: "cctv-sequence",
                name: "Camera record",
                image: "assets/rooms/hallway.jpg",
                description: "The camera shows Julian near the bottle at 8:12."
            }
        ]
    },
    {
        id: "study",
        name: "Study",
        image: "assets/rooms/study.jpg",
        desc: "Arthur kept his business papers here.",
        clues: [
            {
                id: "audit-copy",
                name: "Company money records",
                image: "assets/evidence/company-ledger.jpg",
                description: "The records show money was moved using Julian's account. Arthur planned to expose him."
            }
        ]
    }
];

let foundClues = new Set();
let currentRoom = 0;

function go(screenId) {
    const screens = document.querySelectorAll(".screen");

    screens.forEach(function(screen) {
        screen.classList.remove("active");
    });

    document.getElementById(screenId).classList.add("active");

    const labels = {
        home: "WELCOME",
        story: "THE STORY",
        suspects: "THE SUSPECTS",
        rooms: "EXPLORE & COLLECT CLUES",
        guess: "SOLVE THE CASE"
    };

    document.getElementById("progress").textContent = labels[screenId];

    window.scrollTo(0, 0);

    if (screenId === "rooms") {
        renderRoom();
    }
}

function renderSuspects() {
    const grid = document.getElementById("suspectGrid");
    let html = "";

    suspects.forEach(function(suspect) {
        html += `
            <article class="card">
                <img src="${suspect.image}" alt="${suspect.name}">
                <div class="inside">
                    <h3>${suspect.name}</h3>
                    <span class="tag">${suspect.role}</span>
                    <p class="small">${suspect.short}</p>
                    <button class="btn secondary" onclick="showSuspect('${suspect.id}')">Know more</button>
                    <p class="small hidden" id="more-${suspect.id}">${suspect.more}</p>
                </div>
            </article>
        `;
    });

    grid.innerHTML = html;
}

function showSuspect(id) {
    const details = document.getElementById("more-" + id);
    details.classList.toggle("hidden");
}

function renderRoom() {
    const tabs = document.getElementById("roomTabs");
    let tabHTML = "";

    rooms.forEach(function(room, index) {
        let activeClass = "";

        if (index === currentRoom) {
            activeClass = "active";
        }

        tabHTML += `
            <button class="${activeClass}" onclick="currentRoom = ${index}; renderRoom()">
                ${room.name}
            </button>
        `;
    });

    tabs.innerHTML = tabHTML;

    const room = rooms[currentRoom];

    document.getElementById("roomImage").src = room.image;
    document.getElementById("roomName").textContent = room.name;
    document.getElementById("roomDesc").textContent = room.desc;

    let clueHTML = "";

    room.clues.forEach(function(clue) {
        const isFound = foundClues.has(clue.id);
        let buttonText = "Find clue";
        let buttonClass = "btn";

        if (isFound) {
            buttonText = "View clue";
            buttonClass = "btn secondary";
        }

        clueHTML += `
            <div class="clue ${isFound ? 'done' : ''}">
                <img src="${clue.image}" alt="${clue.name}">
                <div>
                    <h4>${clue.name}</h4>
                    <p>${isFound ? "You found this clue!" : "Tap to look closer."}</p>
                    <button class="${buttonClass}" onclick="collectClue('${clue.id}')">
                        ${buttonText}
                    </button>
                </div>
            </div>
        `;
    });

    document.getElementById("clueList").innerHTML = clueHTML;

    document.getElementById("clueCount").textContent =
        "Clues found: " + foundClues.size + " of 8";
}

function collectClue(clueId) {
    let selectedClue = null;

    rooms.forEach(function(room) {
        room.clues.forEach(function(clue) {
            if (clue.id === clueId) {
                selectedClue = clue;
            }
        });
    });

    if (selectedClue === null) {
        return;
    }

    const alreadyFound = foundClues.has(clueId);

    foundClues.add(clueId);

    renderRoom();

    alert(
        (alreadyFound ? "" : "Clue found: ") +
        selectedClue.name + "\n\n" +
        selectedClue.description
    );
}

function checkAnswer() {
    const killer = document.getElementById("killer").value;
    const weapon = document.getElementById("weapon").value;
    const motive = document.getElementById("motive").value;

    const result = document.getElementById("result");

    result.classList.remove("hidden");

    if (killer === "" || weapon === "" || motive === "") {
        result.innerHTML = `
            <h2>Choose all three answers</h2>
            <p>Please select the killer, method and motive.</p>
        `;
        return;
    }

    if (
        killer === "julian" &&
        weapon === "poisoned-goblet" &&
        motive === "fraud"
    ) {
        result.innerHTML = `
            <h2>Case Solved!</h2>
            <p><b>Julian Cross killed Arthur.</b></p>
            <p>He put poison in Arthur's drink to hide the money he had stolen from the company.</p>
            <p>The fingerprint, empty bottle, time record and company ledger all point to Julian.</p>
            <p>You solved the mystery. Well done, detective!</p>
        `;
    } else {
        result.innerHTML = `
            <h2>Not quite!</h2>
            <p>Your answer does not match all the clues. Go back, look at the pictures again and try once more.</p>
        `;
    }
}

function restart() {
    foundClues.clear();
    currentRoom = 0;

    document.getElementById("killer").value = "";
    document.getElementById("weapon").value = "";
    document.getElementById("motive").value = "";

    document.getElementById("result").classList.add("hidden");

    go("home");
}

renderSuspects();
