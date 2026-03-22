import "./style.css";
import { visualizer } from "./utils/visualizer.js";
import { bubbleSort } from "./algorithms/bubbleSort.js";
import { insertionSort } from "./algorithms/insertionSort.js";
import { quickSort } from "./algorithms/quickSort.js";
import { mergeSort } from "./algorithms/mergeSort.js";
import { heapSort } from "./algorithms/heapSort.js";
import { selectionSort } from "./algorithms/selectionSort.js";
import { shellSort } from "./algorithms/shellSort.js";

visualizer.initialize("container");

const sizeRange = document.getElementById("sizeRange");
const speedRange = document.getElementById("speedRange");
const sizeValue = document.getElementById("sizeValue");
const speedValue = document.getElementById("speedValue");

const getSpeedLabel = (value) => {
  if (value >= 4300) return "Cinematic";
  if (value >= 3000) return "Steady";
  if (value >= 1700) return "Balanced";
  if (value >= 800) return "Fast";
  return "Lightning";
};

sizeValue.textContent = sizeRange.value;
speedValue.textContent = getSpeedLabel(parseInt(speedRange.value, 10));

sizeRange.addEventListener("input", (e) => {
  const value = parseInt(e.target.value, 10);
  sizeValue.textContent = value;
  visualizer.updateSize(value);
});

speedRange.addEventListener("input", (e) => {
  const value = parseInt(e.target.value, 10);
  speedValue.textContent = getSpeedLabel(value);
  visualizer.updateSpeed(value);
});

document.getElementById("reset").addEventListener("click", () => {
  visualizer.reset();
});

document.getElementById("soundToggle").addEventListener("change", (event) => {
  if (event.target.checked) {
    visualizer.updateStatus("Sound on");
    return;
  }

  visualizer.updateStatus("Sound off");
});

const sortingAlgorithms = {
  "bubble-sort": bubbleSort,
  "insertion-sort": insertionSort,
  "quick-sort": quickSort,
  "merge-sort": mergeSort,
  "heap-sort": heapSort,
  "selection-sort": selectionSort,
  "shell-sort": shellSort,
};

Object.entries(sortingAlgorithms).forEach(([id, algorithm]) => {
  document.getElementById(id).addEventListener("click", algorithm);
});
