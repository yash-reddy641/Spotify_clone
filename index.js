console.log("lets write js");

let currentSong = new Audio();
let songs = [];
let currentIndex = 0;



// Convert seconds → mm:ss
function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) return "00:00";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return String(minutes).padStart(2, '0') + ":" +
           String(remainingSeconds).padStart(2, '0');
}

// Load songs from backend
async function getSongs() {
    let a = await fetch("http://127.0.0.1:3000/songs/");
    let response = await a.text();

    let div = document.createElement("div");
    div.innerHTML = response;

    let anchors = div.getElementsByTagName("a");
    let list = [];

    for (let element of anchors) {
        let name = element.innerText.trim();
        if (name.endsWith(".mp3")) list.push(name);
    }
    return list;
}

// Play a song
const playMusic = (track, pause = false) => {

    currentIndex = songs.indexOf(track);   // save current index
    currentSong.src = "/songs/" + track;   // update source

    if (!pause) currentSong.play();        // play only once

    play.src = "pause.svg";                // update icon
    // document.querySelector(".songinfo").innerHTML = decodeURI(track);
    let info = document.querySelector(".songinfo");
info.innerHTML = `<span>${decodeURI(track)}</span>`;
info.classList.add("marquee");

    document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
};

// Main function
async function main() {

    // Load playlist
    songs = await getSongs();
    playMusic(songs[0], true);  // load first song without playing
    console.log(songs);

    // Populate UI list
    let songsUL = document.querySelector(".songlist ul");
    for (const song of songs) {
        let cleanName = song
            .replace(/^(\d+[-\s]*)/, "")
            .replace(".mp3", "")
            .trim();

        songsUL.innerHTML += `<li data-file="${song}">${cleanName}</li>`;
    }

    
    document.querySelectorAll(".songlist ul li").forEach(li => {
    li.addEventListener("click", () => {

        // Remove scroll from all items
        document.querySelectorAll(".songlist ul li").forEach(item => {
            item.classList.remove("scroll");
            item.innerHTML = item.innerText;  // remove span wrap
        });

        // Add scroll effect to clicked item
        let songName = li.innerText;
        li.innerHTML = `<span>${songName}</span>`;
        li.classList.add("scroll");

        // Play song
        let track = li.getAttribute("data-file");
        playMusic(track);

        // Stop scrolling when song ends
        currentSong.onended = () => {
            li.classList.remove("scroll");
            li.innerHTML = songName;  // restore normal
        };
    });
});


    // Play / Pause button
    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play();
            play.src = "pause.svg";
        } else {
            currentSong.pause();
            play.src = "play.svg";
        }
    });

    // Time update & seekbar movement
    currentSong.addEventListener("timeupdate", () => {
        document.querySelector(".songtime").innerHTML =
            `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`;

        document.querySelector(".circle").style.left =
            (currentSong.currentTime / currentSong.duration) * 100 + "%";
    });

    // Seekbar click
    document.querySelector(".seekbar").addEventListener("click", e => {
        let clickX = e.offsetX;
        let barWidth = e.target.getBoundingClientRect().width;
        let percent = (clickX / barWidth) * 100;

        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = (currentSong.duration * percent) / 100;
    });

    // Sidebar open
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0";
    });

    // Sidebar close
    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%";
    });

    // PREVIOUS (first → last)
previous.addEventListener("click", () => {

    if (currentIndex === 0) {
        currentIndex = songs.length - 1;   // go to last song
    } else {
        currentIndex--;
    }

    playMusic(songs[currentIndex]);
});

// NEXT (last → first)
next.addEventListener("click", () => {

    if (currentIndex === songs.length - 1) {
        currentIndex = 0;   // go to first song
    } else {
        currentIndex++;
    }

    playMusic(songs[currentIndex]);
});

// volume

document.querySelector(".range input").addEventListener("input", (e) => {
    console.log(e.target.value);
    currentSong.volume = e.target.value / 100;
});


document.querySelectorAll(".songlist ul li").forEach(li => {
    li.addEventListener("click", () => {
        let track = li.getAttribute("data-file");
        playMusic(track);
    });
});




document.querySelectorAll(".songlist ul li").forEach(li => {
    li.addEventListener("click", () => {

        // REMOVE OLD HIGHLIGHT
        document.querySelectorAll(".songlist ul li")
            .forEach(item => item.classList.remove("active"));

        // ADD NEW HIGHLIGHT
        li.classList.add("active");

        // PLAY SONG
        let track = li.getAttribute("data-file");
        playMusic(track);
    });
});



// --- CARD CLICK → PLAY MATCHED SONG ---
let cards = document.querySelectorAll(".card");

cards.forEach((card, index) => {
    card.addEventListener("click", () => {

        // Because you have 1 extra LI (Song Names), shift index by +1
        let liIndex = index + 1;

        // REMOVE scroll + active from ALL songs
        document.querySelectorAll(".songlist ul li").forEach(item => {
            item.classList.remove("scroll");
            item.classList.remove("active");
            item.innerHTML = item.innerText;
        });

        // ADD scroll + active to CORRECT matching library item
        let li = document.querySelectorAll(".songlist ul li")[liIndex];
        if (li) {
            let name = li.innerText;
            li.innerHTML = `<span>${name}</span>`;
            li.classList.add("scroll");
            li.classList.add("active");
        }

        // PLAY CORRECT SONG
        let track = songs[index]; 
        playMusic(track);

     
        currentSong.onended = () => {

    // Remove scroll of current song
    if (li) {
        li.classList.remove("scroll");
        li.innerHTML = li.innerText;
    }

    // AUTO NEXT SONG
    if (currentIndex === songs.length - 1) {
        currentIndex = 0;  // last → first
    } else {
        currentIndex++;    // go next
    }

    // Play next song
    playMusic(songs[currentIndex]);

    // Update highlight in library
    let nextLiIndex = currentIndex + 1; // because your list has extra dummy li
    let nextLi = document.querySelectorAll(".songlist ul li")[nextLiIndex];

    // Remove old highlights
    document.querySelectorAll(".songlist ul li").forEach(item => {
        item.classList.remove("active");
        item.classList.remove("scroll");
        item.innerHTML = item.innerText;
    });

    // Add new highlight + scroll
    if (nextLi) {
        let name = nextLi.innerText;
        nextLi.innerHTML = `<span>${name}</span>`;
        nextLi.classList.add("active");
        nextLi.classList.add("scroll");
    }
};

    });
});




}

main(); 