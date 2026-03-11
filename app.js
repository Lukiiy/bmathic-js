const term = document.getElementById("term");
const hiddenInput = document.getElementById("hInput");
const lines = [];

let inputBuf = "";
let awaiting = false;
let nums, ops, current;
let score = 0;
let total = 0;

const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[char]));

function render() {
    const view = lines.slice();

    if (awaiting) view.push('? ' + escapeHTML(inputBuf) + "<span class='cursor'>_</span>");

    term.innerHTML = view.join("\n");
    term.scrollTop = term.scrollHeight;
}

function println(s = "") {
    lines.push(String(s));
    render();
}

function genQuestion() {
    const count = Math.random() < .5 ? 2 : 4;

    nums = Array.from({ length: count }, () => Math.floor(Math.random() * 20) + 1);
    ops = Array.from({ length: count - 1 }, () => Math.floor(Math.random() * 2));

    let eq = String(nums[0]);
    for (let i = 0; i < ops.length; i++) eq += (ops[i] === 0 ? " + " : " - ") + nums[i + 1];

    return {
        eq,
        count
    };
}

function calcResult(count) {
    let result = nums[0];

    for (let i = 0; i < count - 1; i++) result = ops[i] === 0 ? result + nums[i + 1] : result - nums[i + 1];

    return result;
}

function nextQuestion() {
    current = genQuestion();

    println('');
    println("Solve: " + current.eq);

    inputBuf = '';
    awaiting = true;

    render();
}

function submit(raw) {
    const str = raw.trim();
    const up = str.toUpperCase();

    if (up === "Q" || up === "QUIT" || up === "EXIT") {
        println('');
        println(`Bye bye! (Score: ${score}/${total})`);

        awaiting = false;
        render();

        document.removeEventListener("keydown", onKey);
        return;
    }

    const userAns = Number.isFinite(parseFloat(str)) ? parseFloat(str) : 0;
    const result = calcResult(current.count);

    total++;

    if (userAns === result) {
        score++;
        println("Correct!");
    } else println("Wrong. The answer is " + result);

    awaiting = false;
    render();
    setTimeout(nextQuestion, 700);
}

function onKey(e) {
    if (!awaiting) return;

    if (e.key === "Backspace") {
        inputBuf = inputBuf.slice(0, -1);
        render();
        e.preventDefault();
    } else if (e.key === "Enter") {
        lines.push('? ' + inputBuf);
        submit(inputBuf);
        e.preventDefault();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
        inputBuf += e.key;
        render();
        e.preventDefault();
    }
}

println("bmathic");
println("<a href='https://github.com/Lukiiy/bmathic'>Original</a>");

document.addEventListener("keydown", onKey);
term.addEventListener("click", () => term.focus());

hiddenInput.addEventListener("input", () => {
    if (!awaiting) return;

    inputBuf = hiddenInput.value;
    render();
});

hiddenInput.addEventListener("keydown", (e) => {
    if (!awaiting) return;

    if (e.key === "Enter") {
        lines.push('? ' + inputBuf);
        submit(inputBuf);
        e.preventDefault();
    }
});

if (window.matchMedia("(pointer: coarse)").matches) {
    document.addEventListener("touchstart", () => hiddenInput.focus());
    document.addEventListener("click", () => hiddenInput.focus());

    hiddenInput.focus();
}

nextQuestion();