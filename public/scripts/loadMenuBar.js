let loggedIn;
let menuBarListExpanded;
let userElementExpanded;
let searchExpanded;

async function getmenuBarData() {
    let response = await fetch("/loggedIn");

    let jsonData = await response.json();

    return jsonData;
}

async function addmenuBar() {
    let menuBarNav = document.getElementById("menuBar");

    let menuBarList = document.createElement("ul");
    menuBarList.classList.add("menuBarList");
    menuBarListExpanded = false;

    menuBarNav.append(menuBarList);

    addmenuBarPostMemeElement(menuBarList);
    addmenuBarSearchElement(menuBarList);
    await addmenuBarAccountElements(menuBarList);
    addmenuBarLogoElement(menuBarList);
    
    document.addEventListener("click", clickHandler);
}


function addmenuBarLogoElement(container) {
    let logo = document.createElement("img");
    logo.classList.add("menuBarLogo");
    logo.src = "/images/site/logo.png";
    logo.height = 50;

    let logoLink = document.createElement("a");
    logoLink.classList.add("menuBarLink");
    logoLink.href = "/";
    logoLink.append(logo);

    let logoContainer = document.createElement("li");
    logoContainer.classList.add("menuBarItem", "left");
    logoContainer.append(logoLink);

    container.prepend(logoContainer);
}

function addmenuBarSearchElement(container) {
    let searchInput = document.createElement("input");
    searchInput.classList.add("searchInput");
    searchInput.id = "searchInput";
    searchInput.placeholder = "Search for anything...";
    searchInput.form = "searchForm";
    searchExpanded = false;

    let searchButton = document.createElement("button");
    searchButton.classList.add("searchButton");
    searchButton.id = "searchButton";
    searchButton.innerText = "\u{1F50E}";
    searchButton.type = "submit";
    searchButton.form = "searchForm";
    
    let searchForm = document.createElement("form");
    searchForm.classList.add("searchForm", "bordered");
    searchForm.id = "searchForm";
    searchForm.append(searchInput, searchButton);
    searchForm.addEventListener("submit", searchSubmit);

    let searchContainer = document.createElement("li");
    searchContainer.classList.add("menuBarItem", "right");
    searchContainer.id = "searchContainer";
    searchContainer.append(searchForm);

    container.prepend(searchContainer);
}

function addmenuBarPostMemeElement(container) {
    let postMemeText = document.createElement("span");
    postMemeText.classList.add("menuBarText");
    postMemeText.innerText = "Post Meme";
    
    let postMemeLink = document.createElement("a");
    postMemeLink.classList.add("menuBarLink");
    postMemeLink.href = "/post-meme.html";
    postMemeLink.append(postMemeText);

    let postMemeContainer = document.createElement("li");
    postMemeContainer.classList.add("menuBarItem", "right");
    postMemeContainer.append(postMemeLink);

    container.prepend(postMemeContainer);
}

async function addmenuBarAccountElements (container) {

    let data = await getmenuBarData();

    if (data.loggedIn === false) {
        loggedIn = false;
        addmenuBarRegisterElement(container);
        addmenuBarLoginElement(container);
    } else {
        loggedIn = true;
        addmenuBarUserElement(container, data.responseData[0]);
    }
}

function addmenuBarRegisterElement(container) {
    let registerText = document.createElement("span");
    registerText.classList.add("menuBarText");
    registerText.innerText = "Register";
    
    let registerButton = document.createElement("a");
    registerButton.classList.add("menuBarButton", "round");
    registerButton.href = "/";
    registerButton.append(registerText);

    let registerContainer = document.createElement("li");
    registerContainer.classList.add("menuBarItem", "right");
    registerContainer.append(registerButton);

    container.prepend(registerContainer);
}

function addmenuBarLoginElement(container) {
    let loginText = document.createElement("span");
    loginText.classList.add("menuBarText");
    loginText.innerText = "Login";
    
    let loginButton = document.createElement("a");
    loginButton.classList.add("menuBarButton", "round");
    loginButton.href = "/login.html";
    loginButton.append(loginText);

    let loginContainer = document.createElement("li");
    loginContainer.classList.add("menuBarItem", "right");
    loginContainer.append(loginButton);

    container.prepend(loginContainer);
}

function addmenuBarUserElement(container, data) {
    let PFP = document.createElement("img");
    PFP.classList.add("menuBarPFP", "PFP");
    if (data.PFP && data.PFP.length !== 0) {
        PFP.src = data.PFP;
    } else {
        PFP.src = "/images/site/profile-default.svg";
    }
    PFP.width = 40;
    PFP.height = 40;

    let usernameText = document.createElement("span");
    usernameText.classList.add("menuBarText");
    usernameText.innerText = data.USERNAME;

    let userLink = document.createElement("div");
    userLink.id = "userElement";
    userLink.classList.add("menuBarLink", "bordered");
    userLink.append(PFP, usernameText);

    let profileText = document.createElement("span");
    profileText.classList.add("menuBarText");
    profileText.innerText = "Profile";

    let profileLink = document.createElement("a");
    profileLink.id = "userMenuProfileLink";
    profileLink.classList.add("menuBarLink", "bordered", "userMenuItem");
    profileLink.href = "/profile.html";
    profileLink.display = "none";
    profileLink.append(profileText);

    let logoutText = document.createElement("span");
    logoutText.classList.add("menuBarText");
    logoutText.innerText = "Logout";

    let logoutLink = document.createElement("a");
    logoutLink.id = "userMenuLogoutLink";
    logoutLink.classList.add("menuBarLink", "bordered", "userMenuItem");
    logoutLink.addEventListener("click", logout);
    logoutLink.display = "none";
    logoutLink.append(logoutText);

    let userContainer = document.createElement("div");
    userContainer.classList.add("menuBarItem", "right");
    userContainer.id = "userContainer";
    userElementExpanded = false;
    userContainer.append(userLink, profileLink, logoutLink);

    container.prepend(userContainer);
}

function clickHandler(event) {

    if (loggedIn) {
        
        if (event.target.id === "userElement") {
            toggleUserElement();
        }

        if (!event.target.closest("#userContainer") && userElementExpanded) {
            toggleUserElement();
        }
    }

    if (event.target.id === "hamburger") {
        toggleMenuBarList();
    }

    if (event.target.closest("#main") && menuBarListExpanded) {
        toggleMenuBarList();
    }

    if (!event.target.closest("#searchContainer") && searchExpanded) {
        searchInput.classList.remove("expanded");
        searchExpanded = false;
    }
}

function toggleUserElement() {
    let profileLink = document.getElementById("userMenuProfileLink");
    let logoutLink = document.getElementById("userMenuLogoutLink");

    profileLink.classList.toggle("visible");
    logoutLink.classList.toggle("visible");
    userElementExpanded = !userElementExpanded;

}

function toggleMenuBarList() {
    menuBarListExpanded = !menuBarListExpanded;

    let menuBarList = document.querySelector(".menuBarList");
    menuBarList.classList.toggle("expanded");
    menuBarList.scrollTo(0, 0);

    let main = document.getElementById("main");
    main.classList.toggle("dark");
}

function searchSubmit(event) {
    event.preventDefault();

    if (searchExpanded) {
        let searchInput = document.getElementById("searchInput");
        let searchTerm = encodeURIComponent(searchInput.value.trim());
        window.location.href = "/search.html?term=" + searchTerm;

    } else {
        let searchInput = document.getElementById("searchInput");
        searchInput.classList.add("expanded");

        searchExpanded = true;
    }

}

async function logout() {
    await fetch("/logout");
    window.location.href = "/login.html";
}

window.addEventListener("load", addmenuBar);