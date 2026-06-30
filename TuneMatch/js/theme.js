const toggle = document.getElementById("themeToggle");
const icon = toggle.querySelector("i");

// Load saved theme
const savedTheme = localStorage.getItem("theme");

if(savedTheme === "light"){

    document.body.classList.add("light-mode");

    icon.className = "bi bi-sun-fill";

}

toggle.addEventListener("click", ()=>{

    document.body.classList.toggle("light-mode");

    const light = document.body.classList.contains("light-mode");

    if(light){

        icon.className = "bi bi-sun-fill";

        localStorage.setItem("theme","light");

    }else{

        icon.className = "bi bi-moon-stars-fill";

        localStorage.setItem("theme","dark");
    }

});