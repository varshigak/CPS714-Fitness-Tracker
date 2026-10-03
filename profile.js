const profileForm = document.getElementById("profileForm");

const message = document.getElementById("message");


profileForm.addEventListener("submit", function(event) {

    event.preventDefault();


    const name =
        document.getElementById("name").value;

    const age =
        document.getElementById("age").value;

    const height =
        document.getElementById("height").value;

    const weight =
        document.getElementById("weight").value;

    const fitnessLevel =
        document.getElementById("fitnessLevel").value;


    const profile = {

        name: name,

        age: age,

        height: height,

        weight: weight,

        fitnessLevel: fitnessLevel

    };


    localStorage.setItem(
        "userProfile",
        JSON.stringify(profile)
    );


    displayProfile(profile);


    message.textContent =
        "✓ Changes saved";


    setTimeout(function() {

        message.textContent = "";

    }, 3000);

});


function displayProfile(profile) {

    document.getElementById("displayName").textContent =
        profile.name;


    document.getElementById("displayAge").textContent =
        profile.age + " years";


    document.getElementById("displayHeight").textContent =
        profile.height + " cm";


    document.getElementById("displayWeight").textContent =
        profile.weight + " kg";


    document.getElementById("displayFitnessLevel").textContent =
        profile.fitnessLevel;



    document.getElementById("profileName").textContent =
        profile.name;


    document.getElementById("profileAge").textContent =
        profile.age;


    document.getElementById("profileHeight").textContent =
        profile.height;


    document.getElementById("profileWeight").textContent =
        profile.weight;


    document.getElementById("profileLevel").textContent =
        profile.fitnessLevel;


    if (profile.name.length > 0) {

        document.getElementById("profileInitial").textContent =
            profile.name.charAt(0).toUpperCase();

    }

}


function loadProfile() {

    const savedProfile =
        localStorage.getItem("userProfile");


    if (savedProfile) {

        const profile =
            JSON.parse(savedProfile);


        document.getElementById("name").value =
            profile.name;


        document.getElementById("age").value =
            profile.age;


        document.getElementById("height").value =
            profile.height;


        document.getElementById("weight").value =
            profile.weight;


        document.getElementById("fitnessLevel").value =
            profile.fitnessLevel;


        displayProfile(profile);

    }

}


loadProfile();
