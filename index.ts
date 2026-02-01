const promptSync = require("prompt-sync");
const prompt = promptSync({ sigint: false });

let periodicTable = [];
try {
  periodicTable = require("./periodic_table.json");
} catch (error) {
  console.error("Error loading periodic table data:", error);
  process.exit(1);
}

function getGroup(atomicNumber) {
  const periods = [2, 8, 8, 18, 18, 32, 32, 26];
  let currentPeriod = 1;
  let elementsInPeriod = 0;
  
  for (let i = 1; i < atomicNumber; i++) {
    elementsInPeriod++;
    if (elementsInPeriod >= periods[currentPeriod - 1]) {
      currentPeriod++;
      elementsInPeriod = 0;
    }
  }
  
  if (atomicNumber <= 2) return atomicNumber;
  if (atomicNumber <= 10) return atomicNumber <= 4 ? atomicNumber : atomicNumber - 8;
  if (atomicNumber <= 18) return atomicNumber <= 12 ? atomicNumber - 8 : atomicNumber - 10;
  if (atomicNumber <= 36) return atomicNumber <= 20 ? atomicNumber - 10 : atomicNumber - 18;
  if (atomicNumber <= 54) return atomicNumber <= 38 ? atomicNumber - 18 : atomicNumber - 36;
  if (atomicNumber <= 86) return atomicNumber <= 56 ? atomicNumber - 36 : atomicNumber - 54;
  return atomicNumber <= 88 ? atomicNumber - 54 : atomicNumber - 86;
}

class PeriodicTableApp {
  constructor() {
    this.selectedGroups = [];
    this.selectedElements = [];
    this.quizMode = "atomic-number";
    this.stats = {};
    this.totalAttempts = 0;
    this.correctAttempts = 0;
    this.totalTimeMs = 0;
    this.pool = [];
    this.initializeStats();
  }

  initializeStats() {
    periodicTable.forEach(el => {
      this.stats[el.symbol] = { attempts: 0, failures: 0, totalTimeMs: 0 };
    });
  }

  shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = arr[i];
      arr[i] = arr[j];
      arr[j] = temp;
    }
    return arr;
  }

  updateSelectedElements() {
    this.selectedElements = [];
    const groups = this.getElementGroups();
    
    for (const groupName of this.selectedGroups) {
      const elements = groups[groupName];
      if (elements) {
        this.selectedElements.push(...elements);
      }
    }
    
    this.selectedElements = this.removeDuplicates(this.selectedElements);
    this.pool = [];
  }

  getElementGroups() {
    return {
      "3D": periodicTable.filter(el => el.atomicNumber >= 21 && el.atomicNumber <= 30),
      "Actinoids": periodicTable.filter(el => el.atomicNumber >= 89 && el.atomicNumber <= 103),
      "Lanthanoids": periodicTable.filter(el => el.atomicNumber >= 57 && el.atomicNumber <= 71),
      "4D": periodicTable.filter(el => el.atomicNumber >= 39 && el.atomicNumber <= 48),
      "5D": periodicTable.filter(el => el.atomicNumber >= 72 && el.atomicNumber <= 80),
      "Group 13": periodicTable.filter(el => [5, 13, 31, 49, 81, 113].includes(el.atomicNumber)),
      "Group 14": periodicTable.filter(el => [6, 14, 32, 50, 82, 114].includes(el.atomicNumber)),
      "Group 15": periodicTable.filter(el => [7, 15, 33, 51, 83, 115].includes(el.atomicNumber)),
      "Group 16": periodicTable.filter(el => [8, 16, 34, 52, 84, 116].includes(el.atomicNumber)),
      "Group 17": periodicTable.filter(el => [9, 17, 35, 53, 85, 117].includes(el.atomicNumber)),
      "Group 18": periodicTable.filter(el => [2, 10, 18, 36, 54, 86, 118].includes(el.atomicNumber)),
      "s-block": periodicTable.filter(el => {
        const group = getGroup(el.atomicNumber);
        return group === 1 || group === 2;
      })
    };
  }

  removeDuplicates(arr) {
    const seen = new Set();
    return arr.filter(item => {
      const key = item.atomicNumber;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  getNextElement() {
    if (this.selectedElements.length === 0) {
      throw new Error("No elements selected. Please select element groups first.");
    }
    
    if (this.pool.length === 0) {
      this.pool = this.shuffle(this.selectedElements);
      console.log("\n— New cycle —\n");
    }
    
    const element = this.pool.pop();
    if (!element) {
      throw new Error("No elements available in pool");
    }
    return element;
  }

  showMainMenu() {
    console.clear();
    console.log("=== Periodic Table Learning Tool ===\n");
    
    console.log("Current Mode: " + this.getModeDisplay());
    console.log("Selected Groups: " + (this.selectedGroups.length > 0 ? this.selectedGroups.join(", ") : "None"));
    console.log("Selected Elements: " + this.selectedElements.length + " elements\n");
    
    console.log("Commands:");
    console.log("  1. Select element groups");
    console.log("  2. Change quiz mode");
    console.log("  3. Start quiz");
    console.log("  4. Explore elements");
    console.log("  5. View statistics");
    console.log("  :q - Quit\n");
  }

  getModeDisplay() {
    switch (this.quizMode) {
      case "atomic-number": return "Atomic Number Quiz (Symbol → Number)";
      case "name-to-symbol": return "Name to Symbol Quiz";
      case "symbol-to-name": return "Symbol to Name Quiz";
      case "explore": return "Exploration Mode";
      default: return "Unknown";
    }
  }

  showGroupSelection() {
    const groups = this.getElementGroups();
    
    while (true) {
      console.clear();
      console.log("=== Select Element Groups ===\n");
      console.log("Available groups (select numbers, separated by commas):");
      
      const groupNames = Object.keys(groups);
      groupNames.forEach((group, index) => {
        const isSelected = this.selectedGroups.includes(group);
        const status = isSelected ? "[✓]" : "[ ]";
        const groupElements = groups[group];
        const count = groupElements ? groupElements.length : 0;
        console.log(`  ${index + 1}. ${status} ${group} (${count} elements)`);
      });
      
      console.log("\nCommands:");
      console.log("  Enter numbers to toggle selection (e.g., 1,3,5)");
      console.log("  all - Select all groups");
      console.log("  none - Deselect all groups");
      console.log("  :b - Back to main menu\n");
      
      const input = prompt("Select groups > ");
      
      if (input === null || input.trim() === ":b") break;
      if (input.trim() === "all") {
        groupNames.forEach(group => {
          if (!this.selectedGroups.includes(group)) {
            this.selectedGroups.push(group);
          }
        });
        this.updateSelectedElements();
        continue;
      }
      if (input.trim() === "none") {
        this.selectedGroups = [];
        this.updateSelectedElements();
        continue;
      }
      
      const numbers = input.split(",").map(n => n.trim()).filter(n => /^\d+$/.test(n));
      const validNumbers = numbers.map(n => parseInt(n) - 1).filter(n => n >= 0 && n < groupNames.length);
      
      validNumbers.forEach(index => {
        const group = groupNames[index];
        if (group && this.selectedGroups.includes(group)) {
          this.selectedGroups = this.selectedGroups.filter(g => g !== group);
        } else if (group) {
          this.selectedGroups.push(group);
        }
      });
      
      this.updateSelectedElements();
    }
  }

  showModeSelection() {
    console.clear();
    console.log("=== Select Quiz Mode ===\n");
    console.log("1. Atomic Number Quiz (Symbol → Number)");
    console.log("2. Name to Symbol Quiz");
    console.log("3. Symbol to Name Quiz");
    console.log("4. Exploration Mode");
    console.log("\n:b - Back to main menu");
    
    const input = prompt("Select mode > ");
    
    if (input === null || input.trim() === ":b") return;
    
    switch (input.trim()) {
      case "1": this.quizMode = "atomic-number"; break;
      case "2": this.quizMode = "name-to-symbol"; break;
      case "3": this.quizMode = "symbol-to-name"; break;
      case "4": this.quizMode = "explore"; break;
      default: console.log("Invalid selection"); return;
    }
  }

  runQuiz() {
    if (this.selectedElements.length === 0) {
      console.log("No elements selected! Please select element groups first.");
      prompt("Press Enter to continue...");
      return;
    }
    
    console.clear();
    console.log("=== Quiz Mode ===");
    console.log("Type ':b' to return to main menu\n");
    
    while (true) {
      try {
        const element = this.getNextElement();
        let question;
        let correctAnswer;
        
        switch (this.quizMode) {
          case "atomic-number":
            question = `Element: ${element.symbol} → Atomic number?`;
            correctAnswer = element.atomicNumber.toString();
            break;
          case "name-to-symbol":
            question = `Element: ${element.name} → Symbol?`;
            correctAnswer = element.symbol;
            break;
          case "symbol-to-name":
            question = `Element: ${element.symbol} → Name?`;
            correctAnswer = element.name;
            break;
          default:
            return;
        }
        
        console.log(question);
        const start = process.hrtime.bigint();
        const input = prompt("> ");
        const end = process.hrtime.bigint();
        
        if (input === null || input.trim() === ":b") break;
        
        const timeMs = Number(end - start) / 1_000_000;
        const answer = input.trim();
        
        this.totalAttempts++;
        this.totalTimeMs += timeMs;
        const elementStats = this.stats[element.symbol];
        if (elementStats) {
          elementStats.attempts++;
          elementStats.totalTimeMs += timeMs;
        }
        
        const isCorrect = answer.toLowerCase() === (correctAnswer || '').toLowerCase();
        
        if (isCorrect) {
          this.correctAttempts++;
          console.log("✓ Correct");
        } else {
          if (elementStats) {
            elementStats.failures++;
          }
          console.log(`✗ Wrong (Correct: ${correctAnswer})`);
        }
        
        console.log(`Time: ${timeMs.toFixed(0)} ms\n`);
        
      } catch (error) {
        console.log("Error: " + error.message);
        break;
      }
    }
  }

  exploreElements() {
    console.clear();
    console.log("=== Element Explorer ===\n");
    
    if (this.selectedElements.length === 0) {
      console.log("Showing all elements. Use group selection to filter.\n");
    }
    
    const elementsToShow = this.selectedElements.length > 0 ? this.selectedElements : periodicTable;
    elementsToShow.sort((a, b) => a.atomicNumber - b.atomicNumber);
    
    console.log("Atomic Number | Symbol | Name         | Atomic Mass");
    console.log("-------------|--------|--------------|------------");
    
    elementsToShow.forEach(el => {
      console.log(
        `${el.atomicNumber.toString().padStart(12)} | ${el.symbol.padEnd(6)} | ${el.name.padEnd(12)} | ${el.atomicMass}`
      );
    });
    
    console.log(`\n${elementsToShow.length} elements displayed`);
    prompt("\nPress Enter to continue...");
  }

  showStatistics() {
    console.clear();
    console.log("=== Session Statistics ===\n");
    
    console.log(`Total attempts: ${this.totalAttempts}`);
    console.log(`Correct: ${this.correctAttempts}`);
    console.log(`Incorrect: ${this.totalAttempts - this.correctAttempts}`);
    
    const accuracy = this.totalAttempts === 0 ? 0 : (this.correctAttempts / this.totalAttempts) * 100;
    console.log(`Accuracy: ${accuracy.toFixed(1)}%`);
    
    if (this.totalAttempts > 0) {
      console.log(`Average response time: ${(this.totalTimeMs / this.totalAttempts).toFixed(0)} ms`);
    }
    
    console.log("\nPer-element breakdown:");
    const attemptedElements = Object.entries(this.stats).filter(([_, stats]) => stats.attempts > 0);
    
    if (attemptedElements.length === 0) {
      console.log("No elements attempted yet.");
    } else {
      attemptedElements.sort((a, b) => b[1].attempts - a[1].attempts);
      
      attemptedElements.forEach(([symbol, stats]) => {
        const failRate = stats.attempts > 0 ? ((stats.failures / stats.attempts) * 100).toFixed(0) : "0";
        const avgTime = stats.attempts > 0 ? (stats.totalTimeMs / stats.attempts).toFixed(0) : "0";
        
        console.log(
          `  ${symbol} → attempts: ${stats.attempts}, failures: ${stats.failures}, fail rate: ${failRate}%, avg time: ${avgTime}ms`
        );
      });
    }
    
    prompt("\nPress Enter to continue...");
  }

  run() {
    while (true) {
      this.showMainMenu();
      const input = prompt("Command > ");
      
      if (input === null) continue;
      
      switch (input.trim()) {
        case "1": this.showGroupSelection(); break;
        case "2": this.showModeSelection(); break;
        case "3": this.runQuiz(); break;
        case "4": this.exploreElements(); break;
        case "5": this.showStatistics(); break;
        case ":q":
          console.clear();
          console.log("=== Session Summary ===\n");
          console.log(`Total attempts: ${this.totalAttempts}`);
          console.log(`Correct: ${this.correctAttempts}`);
          const accuracy = this.totalAttempts === 0 ? 0 : (this.correctAttempts / this.totalAttempts) * 100;
          console.log(`Accuracy: ${accuracy.toFixed(1)}%`);
          console.log("\nGoodbye!");
          process.exit(0);
        default:
          console.log("Invalid command. Please try again.");
          prompt("Press Enter to continue...");
      }
    }
  }
}

const app = new PeriodicTableApp();
app.run();