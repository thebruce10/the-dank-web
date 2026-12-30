window.addEventListener("load", setupPage);

let rawParameters = window.location.search;
let parameters = new URLSearchParams(rawParameters);

async function getData(ID) {

    let response = await fetch("/meme?id=" + ID);

    let jsonData = await response.json();

    return jsonData;
}


async function setupPage() {
    let memeID = (parameters.has("id")) ? decodeURIComponent(parameters.get("id")) : "";

    data = await getData(memeID);

    let userID = data[0].USER_ID;
    let username = data[0].USERNAME;

    let title = data[0].TITLE;
    let memeImage = data[0].MEME;
    let date = new Date(data[0].POSTED).toLocaleString("en-GB",
        {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            day: "2-digit",
            month: "2-digit",
            year: "2-digit"
        }
    );

    let titleElement = document.getElementById("memeTitle");
    titleElement.innerText = title;

    document.title = title + " - The Dank Web";

    let memeUserLinkElement = document.getElementById("memeUserLink");
    memeUserLinkElement.innerText = username;
    memeUserLinkElement.href = "/user.html?id=" + encodeURIComponent(userID);

    let memeDateElement = document.getElementById("memeDate");
    memeDateElement.innerText = date;

    let memeImageElement = document.getElementById("memeMeme");
    memeImageElement.src = memeImage;

}