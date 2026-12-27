(function () {
  var root = document.getElementById("quiz");
  if (!root) return;

  var steps = [
    {
      key: "goal",
      legend: "What is your main fitness goal?",
      options: [
        { value: "lose", label: "Lose weight" },
        { value: "muscle", label: "Build muscle" },
        { value: "endurance", label: "Improve endurance" },
        { value: "tone", label: "Tone my body" },
        { value: "fitness", label: "Improve overall fitness" }
      ]
    },
    {
      key: "level",
      legend: "What is your current fitness level?",
      options: [
        { value: "beginner", label: "Beginner" },
        { value: "intermediate", label: "Intermediate" },
        { value: "advanced", label: "Advanced" }
      ]
    },
    {
      key: "place",
      legend: "Where would you prefer to train?",
      options: [
        { value: "gym", label: "At the gym" },
        { value: "home", label: "At home" },
        { value: "online", label: "Online with a coach" }
      ]
    },
    {
      key: "frequency",
      legend: "How many times per week can you train?",
      options: [
        { value: "1-2", label: "1–2 times" },
        { value: "3-4", label: "3–4 times" },
        { value: "5+", label: "5+ times" }
      ]
    }
  ];

  var phrases = {
    goal: {
      lose: "lose weight",
      muscle: "build muscle",
      endurance: "improve endurance",
      tone: "tone your body",
      fitness: "improve your overall fitness"
    },
    level: {
      beginner: "a beginner",
      intermediate: "at an intermediate level",
      advanced: "advanced"
    },
    place: {
      gym: "at the gym",
      home: "at home",
      online: "online with a coach"
    },
    frequency: {
      "1-2": "1–2 times",
      "3-4": "3–4 times",
      "5+": "5 or more times"
    }
  };

  var programs = {
    personal: {
      name: "Personal training",
      why: "Personal training puts a coach in the room with you, so form, load, and accountability stay specific to your body."
    },
    online: {
      name: "Online coaching",
      why: "Online coaching gives you a plan and regular check-ins without tying every session to one gym floor."
    },
    program: {
      name: "Individual program",
      why: "An individual program gives you a written plan you can run on your own, built around your week and your goal."
    }
  };

  var state = {
    index: 0,
    answers: {}
  };

  var title = document.getElementById("quiz-title");
  var count = document.getElementById("quiz-count");
  var bar = document.getElementById("quiz-bar");
  var viewport = document.getElementById("quiz-steps");
  var nav = document.getElementById("quiz-nav");
  var backBtn = document.getElementById("quiz-back");
  var nextBtn = document.getElementById("quiz-next");
  var result = document.getElementById("quiz-result");
  var resultTitle = document.getElementById("quiz-result-title");
  var resultCopy = document.getElementById("quiz-result-copy");
  var restartBtn = document.getElementById("quiz-restart");
  var live = document.getElementById("quiz-live");

  function pad(value) {
    return value < 10 ? "0" + value : String(value);
  }

  function recommend(answers) {
    if (answers.place === "online") return "online";

    if (answers.place === "home") {
      if (answers.level === "beginner") return "online";
      return "program";
    }

    if (
      answers.level === "advanced" &&
      (answers.frequency === "5+" || answers.goal === "tone" || answers.goal === "endurance")
    ) {
      return "program";
    }

    return "personal";
  }

  function summary(answers, programKey) {
    var level = phrases.level[answers.level];
    var levelText = answers.level === "advanced" ? "You already train at an advanced level" : "You are starting as " + level;

    return (
      "You want to " +
      phrases.goal[answers.goal] +
      ". " +
      levelText +
      ", you prefer to train " +
      phrases.place[answers.place] +
      ", and you can train " +
      phrases.frequency[answers.frequency] +
      " a week. " +
      programs[programKey].why
    );
  }

  function renderSteps() {
    viewport.innerHTML = steps
      .map(function (step, stepIndex) {
        var options = step.options
          .map(function (option, optionIndex) {
            var id = step.key + "-" + option.value;
            return (
              '<label class="option" for="' + id + '">' +
                '<span class="option__index">' + pad(optionIndex + 1) + "</span>" +
                '<span class="option__label">' + option.label + "</span>" +
                '<input type="radio" id="' + id + '" name="' + step.key + '" value="' + option.value + '">' +
              "</label>"
            );
          })
          .join("");

        return (
          '<fieldset class="quiz__step" data-step="' + stepIndex + '" hidden>' +
            "<legend>" + step.legend + "</legend>" +
            options +
          "</fieldset>"
        );
      })
      .join("");
  }

  function currentStep() {
    return viewport.querySelector('[data-step="' + state.index + '"]');
  }

  function selectedValue() {
    var step = currentStep();
    if (!step) return "";
    var checked = step.querySelector("input:checked");
    return checked ? checked.value : "";
  }

  function announce(message) {
    live.textContent = "";
    window.setTimeout(function () {
      live.textContent = message;
    }, 30);
  }

  function showQuestion() {
    result.hidden = true;
    result.classList.remove("is-active");
    nav.hidden = false;

    viewport.querySelectorAll(".quiz__step").forEach(function (step) {
      var active = Number(step.getAttribute("data-step")) === state.index;
      step.hidden = !active;
      step.classList.toggle("is-active", active);
    });

    var step = steps[state.index];
    title.textContent = step.legend;
    count.textContent = pad(state.index + 1) + " / " + pad(steps.length);
    bar.style.width = ((state.index + 1) / steps.length) * 100 + "%";
    bar.parentElement.setAttribute("aria-valuenow", String(state.index + 1));
    bar.parentElement.setAttribute("aria-valuetext", "Question " + (state.index + 1) + " of " + steps.length);

    backBtn.hidden = state.index === 0;
    nextBtn.textContent = state.index === steps.length - 1 ? "See recommendation" : "Next";
    nextBtn.disabled = !state.answers[step.key];

    if (state.answers[step.key]) {
      var input = currentStep().querySelector('input[value="' + state.answers[step.key] + '"]');
      if (input) input.checked = true;
    }

    announce("Question " + (state.index + 1) + " of " + steps.length + ". " + step.legend);
  }

  function showResult() {
    var key = recommend(state.answers);
    var program = programs[key];

    viewport.querySelectorAll(".quiz__step").forEach(function (step) {
      step.hidden = true;
      step.classList.remove("is-active");
    });

    nav.hidden = true;
    result.hidden = false;
    result.classList.add("is-active");
    title.textContent = "Your recommendation";
    count.textContent = pad(steps.length) + " / " + pad(steps.length);
    bar.style.width = "100%";
    bar.parentElement.setAttribute("aria-valuenow", String(steps.length));
    bar.parentElement.setAttribute("aria-valuetext", "Quiz complete");
    resultTitle.textContent = program.name;
    resultCopy.textContent = summary(state.answers, key);
    announce("Recommended format: " + program.name + ". " + resultCopy.textContent);
    resultTitle.focus();
  }

  function restart() {
    state.index = 0;
    state.answers = {};
    viewport.querySelectorAll("input").forEach(function (input) {
      input.checked = false;
    });
    showQuestion();
  }

  renderSteps();

  viewport.addEventListener("change", function (event) {
    if (event.target.name !== steps[state.index].key) return;
    state.answers[steps[state.index].key] = event.target.value;
    nextBtn.disabled = false;
  });

    backBtn.addEventListener("click", function () {
    if (state.index === 0) return;
    state.index -= 1;
    showQuestion();
    title.focus();
  });

  nextBtn.addEventListener("click", function () {
    var step = steps[state.index];
    var value = selectedValue();
    if (!value) return;
    state.answers[step.key] = value;

    if (state.index === steps.length - 1) {
      showResult();
      return;
    }

    state.index += 1;
    showQuestion();
    title.focus();
  });

  restartBtn.addEventListener("click", restart);

  root.addEventListener("keydown", function (event) {
    if (event.key !== "Enter" || event.target.tagName !== "INPUT") return;
    if (nextBtn.disabled || result.hidden === false) return;
    event.preventDefault();
    nextBtn.click();
  });

  showQuestion();
})();
