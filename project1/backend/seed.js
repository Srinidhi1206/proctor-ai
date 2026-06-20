require('dotenv').config();
const mongoose = require('mongoose');
const PracticeTest = require('./models/PracticeTest');
const Recruiter = require('./models/Recruiter');
const Assessment = require('./models/Assessment');
const { v4: uuidv4 } = require('uuid');

const practiceData = [
  {
    topic: 'dsa',
    category: 'Data Structures & Algorithms',
    title: 'DSA Fundamentals',
    questions: [
      { question: 'What is the time complexity of binary search?', type: 'mcq', options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'], correctAnswer: 'O(log n)', explanation: 'Binary search halves the search space each iteration.' },
      { question: 'Which data structure uses FIFO ordering?', type: 'mcq', options: ['Stack', 'Queue', 'Heap', 'Tree'], correctAnswer: 'Queue', explanation: 'Queue is First-In-First-Out.' },
      { question: 'What is the worst-case time complexity of QuickSort?', type: 'mcq', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], correctAnswer: 'O(n²)', explanation: 'When pivot selection is poor (already sorted array).' },
      { question: 'Which traversal visits root first?', type: 'mcq', options: ['Inorder', 'Postorder', 'Preorder', 'Level-order'], correctAnswer: 'Preorder', explanation: 'Preorder: Root → Left → Right.' },
      { question: 'What is the height of a balanced BST with n nodes?', type: 'mcq', options: ['O(n)', 'O(n²)', 'O(log n)', 'O(1)'], correctAnswer: 'O(log n)', explanation: 'Balanced BST maintains O(log n) height.' },
      { question: 'Which sorting algorithm is stable?', type: 'mcq', options: ['QuickSort', 'HeapSort', 'MergeSort', 'Selection Sort'], correctAnswer: 'MergeSort', explanation: 'MergeSort preserves relative order of equal elements.' },
      { question: 'What does DFS stand for?', type: 'mcq', options: ['Data First Search', 'Depth First Search', 'Direct File System', 'Dynamic Field Sort'], correctAnswer: 'Depth First Search' },
      { question: 'Which data structure is used in BFS?', type: 'mcq', options: ['Stack', 'Queue', 'Priority Queue', 'HashMap'], correctAnswer: 'Queue' },
      { question: 'What is a hash collision?', type: 'mcq', options: ['When table is full', 'When two keys hash to same index', 'When hash function fails', 'When key is deleted'], correctAnswer: 'When two keys hash to same index' },
      { question: 'Which algorithm finds shortest path in weighted graph?', type: 'mcq', options: ['BFS', 'DFS', 'Dijkstra', 'Prim'], correctAnswer: 'Dijkstra' },
      { question: 'What is the space complexity of recursive DFS on a graph with V vertices?', type: 'mcq', options: ['O(1)', 'O(V)', 'O(E)', 'O(V+E)'], correctAnswer: 'O(V)' },
      { question: 'Which of these is NOT an in-place sorting algorithm?', type: 'mcq', options: ['QuickSort', 'MergeSort', 'HeapSort', 'Bubble Sort'], correctAnswer: 'MergeSort' },
      { question: 'In a min-heap, the root always contains:', type: 'mcq', options: ['Largest element', 'Smallest element', 'Middle element', 'Random element'], correctAnswer: 'Smallest element' },
      { question: 'What is a trie used for?', type: 'mcq', options: ['Graph traversal', 'Storing numbers', 'Prefix-based string operations', 'Hashing'], correctAnswer: 'Prefix-based string operations' },
      { question: 'Which data structure supports O(1) push and pop?', type: 'mcq', options: ['Queue', 'Stack', 'Linked List', 'Tree'], correctAnswer: 'Stack' },
      { question: 'What is the output of inorder traversal of a BST?', type: 'mcq', options: ['Unsorted sequence', 'Sorted sequence', 'Reverse sorted', 'Level order'], correctAnswer: 'Sorted sequence' },
      { question: 'Union-Find is used for:', type: 'mcq', options: ['Sorting', 'Detecting cycles in undirected graph', 'Shortest paths', 'Tree traversal'], correctAnswer: 'Detecting cycles in undirected graph' },
      { question: 'What is amortized O(1) time complexity?', type: 'mcq', options: ['Always constant', 'Average over sequence of operations', 'Best case only', 'Worst case bound'], correctAnswer: 'Average over sequence of operations' },
      { question: 'Which tree has all nodes at same level?', type: 'mcq', options: ['Binary Tree', 'AVL Tree', 'Perfect Binary Tree', 'B-Tree'], correctAnswer: 'Perfect Binary Tree' },
      { question: 'Topological sort applies to:', type: 'mcq', options: ['Undirected graphs', 'Cyclic graphs', 'Directed Acyclic Graphs (DAG)', 'Weighted graphs'], correctAnswer: 'Directed Acyclic Graphs (DAG)' }
    ]
  },
  {
    topic: 'python',
    category: 'Programming Languages',
    title: 'Python Fundamentals',
    questions: [
      { question: 'Which keyword is used to define a function in Python?', type: 'mcq', options: ['function', 'def', 'fun', 'define'], correctAnswer: 'def' },
      { question: 'What is the output of: print(type([]))?', type: 'mcq', options: ["<class 'tuple'>", "<class 'list'>", "<class 'dict'>", "<class 'set'>"], correctAnswer: "<class 'list'>" },
      { question: 'Which of these is immutable in Python?', type: 'mcq', options: ['List', 'Dictionary', 'Tuple', 'Set'], correctAnswer: 'Tuple' },
      { question: 'What does len("hello") return?', type: 'mcq', options: ['4', '5', '6', 'Error'], correctAnswer: '5' },
      { question: 'How do you create a virtual environment in Python?', type: 'mcq', options: ['python -env', 'python -m venv env', 'pip venv env', 'create-env env'], correctAnswer: 'python -m venv env' },
      { question: 'What is the output of: print(2**10)?', type: 'mcq', options: ['20', '512', '1024', '100'], correctAnswer: '1024' },
      { question: 'Which built-in function converts string to integer?', type: 'mcq', options: ['str()', 'integer()', 'int()', 'num()'], correctAnswer: 'int()' },
      { question: 'What does the GIL stand for in Python?', type: 'mcq', options: ['General Interface Layer', 'Global Interpreter Lock', 'Garbage In Library', 'Generic Input Loop'], correctAnswer: 'Global Interpreter Lock' },
      { question: 'Which method removes and returns the last item of a list?', type: 'mcq', options: ['remove()', 'delete()', 'pop()', 'drop()'], correctAnswer: 'pop()' },
      { question: 'What is a lambda in Python?', type: 'mcq', options: ['A class', 'An anonymous function', 'A module', 'A decorator'], correctAnswer: 'An anonymous function' },
      { question: 'What is the output of: bool("")?', type: 'mcq', options: ['True', 'False', 'None', 'Error'], correctAnswer: 'False' },
      { question: 'Which statement is used to skip to next iteration?', type: 'mcq', options: ['break', 'pass', 'continue', 'next'], correctAnswer: 'continue' },
      { question: 'How do you open a file in Python for reading?', type: 'mcq', options: ['open("f", "w")', 'open("f", "r")', 'File.read("f")', 'read("f")'], correctAnswer: 'open("f", "r")' },
      { question: 'What is a decorator in Python?', type: 'mcq', options: ['Comment syntax', 'A function that takes another function', 'A class attribute', 'Loop shorthand'], correctAnswer: 'A function that takes another function' },
      { question: 'Which keyword is used for exception handling?', type: 'mcq', options: ['catch', 'except', 'handle', 'error'], correctAnswer: 'except' },
      { question: 'What does enumerate() do?', type: 'mcq', options: ['Sorts a list', 'Adds index to iterable', 'Reverses a list', 'Counts elements'], correctAnswer: 'Adds index to iterable' },
      { question: 'What is PEP 8?', type: 'mcq', options: ['Python Extension Protocol', 'Python Enhancement Proposal for style', 'Python Error Processor 8', 'Package Extension Policy'], correctAnswer: 'Python Enhancement Proposal for style' },
      { question: 'Which data type is returned by dict.items()?', type: 'mcq', options: ['list', 'tuple', 'dict_items', 'set'], correctAnswer: 'dict_items' },
      { question: 'What is the correct syntax for list comprehension?', type: 'mcq', options: ['[for x in range(5)]', '[x for x in range(5)]', '{x for x in range(5)}', '(x for x in range(5))'], correctAnswer: '[x for x in range(5)]' },
      { question: 'What is __init__ in Python classes?', type: 'mcq', options: ['Destructor', 'Constructor method', 'Static method', 'Class method'], correctAnswer: 'Constructor method' }
    ]
  },
  {
    topic: 'java',
    category: 'Programming Languages',
    title: 'Java Core Concepts',
    questions: [
      { question: 'What is the default value of an int in Java?', type: 'mcq', options: ['null', '1', '0', 'undefined'], correctAnswer: '0' },
      { question: 'Which keyword is used to inherit a class in Java?', type: 'mcq', options: ['implements', 'inherits', 'extends', 'super'], correctAnswer: 'extends' },
      { question: 'What is JVM?', type: 'mcq', options: ['Java Virtual Machine', 'Java Version Manager', 'Java Variable Module', 'Java Validation Method'], correctAnswer: 'Java Virtual Machine' },
      { question: 'Which access modifier has the widest scope?', type: 'mcq', options: ['private', 'protected', 'default', 'public'], correctAnswer: 'public' },
      { question: 'What is the size of int in Java?', type: 'mcq', options: ['2 bytes', '4 bytes', '8 bytes', 'Platform dependent'], correctAnswer: '4 bytes' },
      { question: 'Can Java method be overloaded?', type: 'mcq', options: ['No', 'Yes, by same signature', 'Yes, by different parameters', 'Only in subclasses'], correctAnswer: 'Yes, by different parameters' },
      { question: 'Which interface must be implemented for sorting custom objects?', type: 'mcq', options: ['Serializable', 'Comparable', 'Runnable', 'Iterable'], correctAnswer: 'Comparable' },
      { question: 'What is autoboxing in Java?', type: 'mcq', options: ['Casting primitives manually', 'Auto conversion of primitive to wrapper class', 'Memory management', 'Boxing test objects'], correctAnswer: 'Auto conversion of primitive to wrapper class' },
      { question: 'Which collection allows duplicate key-value pairs?', type: 'mcq', options: ['HashMap', 'HashSet', 'TreeSet', 'None of the above'], correctAnswer: 'None of the above' },
      { question: 'What does String.intern() do?', type: 'mcq', options: ['Converts String to int', 'Returns canonical string from pool', 'Splits string', 'Checks if empty'], correctAnswer: 'Returns canonical string from pool' },
      { question: 'What is a checked exception?', type: 'mcq', options: ['Exception at runtime', 'Exception checked at compile time', 'Null pointer exception', 'Array exception'], correctAnswer: 'Exception checked at compile time' },
      { question: 'Which keyword prevents method overriding?', type: 'mcq', options: ['static', 'private', 'final', 'abstract'], correctAnswer: 'final' },
      { question: 'What is the superclass of all Java classes?', type: 'mcq', options: ['Class', 'String', 'Object', 'Base'], correctAnswer: 'Object' },
      { question: 'What is a functional interface?', type: 'mcq', options: ['Interface with many methods', 'Interface with exactly one abstract method', 'Abstract class', 'Static interface'], correctAnswer: 'Interface with exactly one abstract method' },
      { question: 'What is the output of: System.out.println(10/3)?', type: 'mcq', options: ['3.33', '3', '4', 'Error'], correctAnswer: '3' },
      { question: 'Which Java version introduced lambda expressions?', type: 'mcq', options: ['Java 6', 'Java 7', 'Java 8', 'Java 11'], correctAnswer: 'Java 8' },
      { question: 'What is the difference between == and .equals() in Java?', type: 'mcq', options: ['No difference', '== checks value, equals checks reference', '== checks reference, equals checks value', 'Both check reference'], correctAnswer: '== checks reference, equals checks value' },
      { question: 'What is the purpose of the synchronized keyword?', type: 'mcq', options: ['Speed optimization', 'Thread-safe access to shared resources', 'Avoiding nulls', 'Garbage collection'], correctAnswer: 'Thread-safe access to shared resources' },
      { question: 'Which method is the entry point of Java program?', type: 'mcq', options: ['start()', 'init()', 'main()', 'run()'], correctAnswer: 'main()' },
      { question: 'What is an abstract class?', type: 'mcq', options: ['Cannot have methods', 'Cannot be instantiated, may have abstract methods', 'Same as interface', 'Only has static members'], correctAnswer: 'Cannot be instantiated, may have abstract methods' }
    ]
  },
  {
    topic: 'cpp',
    category: 'Programming Languages',
    title: 'C++ Essentials',
    questions: [
      { question: 'What is the correct way to declare a pointer in C++?', type: 'mcq', options: ['int *p', 'pointer int p', 'int p*', 'int &p'], correctAnswer: 'int *p' },
      { question: 'Which operator is used for dynamic memory allocation?', type: 'mcq', options: ['malloc', 'alloc', 'new', 'create'], correctAnswer: 'new' },
      { question: 'What is a reference in C++?', type: 'mcq', options: ['A pointer', 'An alias for an existing variable', 'A new variable type', 'Null value'], correctAnswer: 'An alias for an existing variable' },
      { question: 'Which of these is not a C++ OOP concept?', type: 'mcq', options: ['Encapsulation', 'Inheritance', 'Compilation', 'Polymorphism'], correctAnswer: 'Compilation' },
      { question: 'What is a destructor?', type: 'mcq', options: ['Creates objects', 'Destroys objects and frees memory', 'Overloads operators', 'Returns values'], correctAnswer: 'Destroys objects and frees memory' },
      { question: 'What is the output of: cout << 5/2?', type: 'mcq', options: ['2.5', '2', '3', 'Error'], correctAnswer: '2' },
      { question: 'What is function overloading?', type: 'mcq', options: ['Two functions same name different parameters', 'Calling function twice', 'Overwriting function', 'Inheriting functions'], correctAnswer: 'Two functions same name different parameters' },
      { question: 'What is virtual function?', type: 'mcq', options: ['Invisible function', 'Function that can be overridden in derived class', 'Template function', 'Static function'], correctAnswer: 'Function that can be overridden in derived class' },
      { question: 'Which header is needed for cout?', type: 'mcq', options: ['<cstdio>', '<io>', '<iostream>', '<output>'], correctAnswer: '<iostream>' },
      { question: 'What is a copy constructor?', type: 'mcq', options: ['Constructor with no args', 'Constructor that copies another object', 'Default constructor', 'Virtual constructor'], correctAnswer: 'Constructor that copies another object' },
      { question: 'What does the "this" pointer refer to?', type: 'mcq', options: ['Current class type', 'Current object', 'Parent class', 'Current function'], correctAnswer: 'Current object' },
      { question: 'STL stands for?', type: 'mcq', options: ['Strong Type Library', 'Standard Template Library', 'Structured Type Layer', 'Static Type List'], correctAnswer: 'Standard Template Library' },
      { question: 'Which container provides O(1) access by index?', type: 'mcq', options: ['list', 'set', 'map', 'vector'], correctAnswer: 'vector' },
      { question: 'What is RAII?', type: 'mcq', options: ['Resource Acquisition Is Initialization', 'Random Access Index Interface', 'Runtime API Interface', 'Recursive Algorithm Interface'], correctAnswer: 'Resource Acquisition Is Initialization' },
      { question: 'What is a template in C++?', type: 'mcq', options: ['Base class', 'Generic programming construct', 'Preprocessor directive', 'Null pointer type'], correctAnswer: 'Generic programming construct' },
      { question: 'Which keyword prevents variable modification?', type: 'mcq', options: ['static', 'const', 'final', 'readonly'], correctAnswer: 'const' },
      { question: 'What happens with memory leak?', type: 'mcq', options: ['Program speeds up', 'Allocated memory not freed', 'Null pointer crash', 'Stack overflow'], correctAnswer: 'Allocated memory not freed' },
      { question: 'What is operator overloading?', type: 'mcq', options: ['Using operators on templates', 'Defining custom behavior of operators for user types', 'Overwriting defaults', 'Built-in feature only'], correctAnswer: 'Defining custom behavior of operators for user types' },
      { question: 'Difference between struct and class in C++?', type: 'mcq', options: ['No difference', 'struct is public by default, class is private', 'class is public by default', 'struct has no methods'], correctAnswer: 'struct is public by default, class is private' },
      { question: 'What is a smart pointer?', type: 'mcq', options: ['Faster raw pointer', 'Pointer that auto-manages memory lifetime', 'Pointer to functions', 'Indexed pointer'], correctAnswer: 'Pointer that auto-manages memory lifetime' }
    ]
  },
  {
    topic: 'sql',
    category: 'Databases',
    title: 'SQL & Databases',
    questions: [
      { question: 'Which SQL clause filters rows?', type: 'mcq', options: ['GROUP BY', 'ORDER BY', 'WHERE', 'HAVING'], correctAnswer: 'WHERE' },
      { question: 'What does PRIMARY KEY ensure?', type: 'mcq', options: ['Sorted order', 'Uniqueness and not null', 'Foreign reference', 'Default values'], correctAnswer: 'Uniqueness and not null' },
      { question: 'Which JOIN returns all rows from both tables?', type: 'mcq', options: ['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL OUTER JOIN'], correctAnswer: 'FULL OUTER JOIN' },
      { question: 'What does GROUP BY do?', type: 'mcq', options: ['Sorts result', 'Groups rows sharing a property', 'Filters groups', 'Creates table'], correctAnswer: 'Groups rows sharing a property' },
      { question: 'Which function counts non-null values?', type: 'mcq', options: ['SUM()', 'TOTAL()', 'COUNT()', 'NUM()'], correctAnswer: 'COUNT()' },
      { question: 'What is a foreign key?', type: 'mcq', options: ['A key from another database', 'Reference to primary key in another table', 'Alternative to primary key', 'Unique column'], correctAnswer: 'Reference to primary key in another table' },
      { question: 'Which command adds a new row?', type: 'mcq', options: ['UPDATE', 'ADD', 'INSERT INTO', 'CREATE ROW'], correctAnswer: 'INSERT INTO' },
      { question: 'What does DISTINCT do?', type: 'mcq', options: ['Counts rows', 'Removes duplicate rows from result', 'Filters nulls', 'Sorts data'], correctAnswer: 'Removes duplicate rows from result' },
      { question: 'Which aggregate function finds maximum value?', type: 'mcq', options: ['UPPER()', 'TOP()', 'MAX()', 'GREATEST()'], correctAnswer: 'MAX()' },
      { question: 'What is a view in SQL?', type: 'mcq', options: ['Physical table copy', 'Stored procedure', 'Virtual table from SELECT query', 'Index type'], correctAnswer: 'Virtual table from SELECT query' },
      { question: 'What does HAVING filter?', type: 'mcq', options: ['Rows before grouping', 'Aggregate groups', 'Columns', 'Foreign keys'], correctAnswer: 'Aggregate groups' },
      { question: 'What is a transaction?', type: 'mcq', options: ['Single SQL statement', 'A unit of work that is atomic', 'Database backup', 'Row lock'], correctAnswer: 'A unit of work that is atomic' },
      { question: 'What does ACID stand for?', type: 'mcq', options: ['Atomicity, Consistency, Isolation, Durability', 'Access, Control, Index, Data', 'Aggregate, Count, Index, Delete', 'None of the above'], correctAnswer: 'Atomicity, Consistency, Isolation, Durability' },
      { question: 'Which index type is default in most databases?', type: 'mcq', options: ['Clustered', 'Non-clustered', 'Bitmap', 'Full-text'], correctAnswer: 'Clustered' },
      { question: 'What does TRUNCATE do vs DELETE?', type: 'mcq', options: ['Both same', 'TRUNCATE is faster and cannot be rolled back', 'DELETE is faster', 'TRUNCATE filters rows'], correctAnswer: 'TRUNCATE is faster and cannot be rolled back' },
      { question: 'Which SQL command is used to modify a table structure?', type: 'mcq', options: ['MODIFY', 'CHANGE', 'ALTER TABLE', 'UPDATE TABLE'], correctAnswer: 'ALTER TABLE' },
      { question: 'What is normalization?', type: 'mcq', options: ['Speed optimization', 'Organizing data to reduce redundancy', 'Adding indexes', 'Partitioning tables'], correctAnswer: 'Organizing data to reduce redundancy' },
      { question: 'Which JOIN returns only matching rows?', type: 'mcq', options: ['LEFT JOIN', 'RIGHT JOIN', 'FULL JOIN', 'INNER JOIN'], correctAnswer: 'INNER JOIN' },
      { question: 'What is a subquery?', type: 'mcq', options: ['Outer query', 'Query inside another query', 'Stored procedure', 'View query'], correctAnswer: 'Query inside another query' },
      { question: 'What does NULL represent in SQL?', type: 'mcq', options: ['Zero value', '0', 'Empty string', 'Absence of a value'], correctAnswer: 'Absence of a value' }
    ]
  },
  {
    topic: 'aptitude',
    category: 'Aptitude',
    title: 'Quantitative Aptitude',
    questions: [
      { question: 'What is 15% of 200?', type: 'mcq', options: ['25', '30', '35', '20'], correctAnswer: '30' },
      { question: 'A train 150m long passes a pole in 15s. What is the speed in km/h?', type: 'mcq', options: ['36', '54', '72', '90'], correctAnswer: '36' },
      { question: 'If A:B = 2:3 and B:C = 4:5, what is A:C?', type: 'mcq', options: ['8:15', '2:5', '4:9', '6:10'], correctAnswer: '8:15' },
      { question: 'The LCM of 12 and 18 is?', type: 'mcq', options: ['6', '36', '72', '24'], correctAnswer: '36' },
      { question: 'What is the next number in the series: 2, 6, 18, 54, ?', type: 'mcq', options: ['72', '108', '162', '81'], correctAnswer: '162' },
      { question: 'If 8 men can complete a work in 6 days, how many days for 12 men?', type: 'mcq', options: ['3', '4', '5', '6'], correctAnswer: '4' },
      { question: 'Simple interest on ₹5000 at 8% for 3 years?', type: 'mcq', options: ['₹1200', '₹1400', '₹1600', '₹1000'], correctAnswer: '₹1200' },
      { question: 'The HCF of 24 and 36 is?', type: 'mcq', options: ['6', '12', '18', '24'], correctAnswer: '12' },
      { question: 'A shopkeeper sells at 20% profit. Cost = ₹500. SP = ?', type: 'mcq', options: ['₹550', '₹575', '₹600', '₹625'], correctAnswer: '₹600' },
      { question: 'What is 40% of 75% of 200?', type: 'mcq', options: ['60', '70', '75', '80'], correctAnswer: '60' },
      { question: 'Pipe A fills tank in 6h, Pipe B in 3h. Together?', type: 'mcq', options: ['2h', '2.5h', '1.5h', '4h'], correctAnswer: '2h' },
      { question: 'A, B, C can do work in 10, 15, 20 days. Together?', type: 'mcq', options: ['4 days', '5 days', '60/13 days', '6 days'], correctAnswer: '60/13 days' },
      { question: 'The average of 10 numbers is 30. If one number is changed from 20 to 40, new average?', type: 'mcq', options: ['30', '32', '35', '31'], correctAnswer: '32' },
      { question: 'Speed of boat in still water = 10 km/h, stream = 2 km/h. Upstream speed?', type: 'mcq', options: ['12', '8', '10', '6'], correctAnswer: '8' },
      { question: 'If 3x + 7 = 22, what is x?', type: 'mcq', options: ['3', '4', '5', '6'], correctAnswer: '5' },
      { question: 'What percent is 45 of 180?', type: 'mcq', options: ['20%', '25%', '30%', '35%'], correctAnswer: '25%' },
      { question: 'The product of two numbers is 576. Their ratio is 4:9. The numbers are?', type: 'mcq', options: ['24, 48', '16, 36', '32, 72', 'None'], correctAnswer: '16, 36' },
      { question: 'In how many ways can 5 people be seated in a row?', type: 'mcq', options: ['24', '120', '60', '20'], correctAnswer: '120' },
      { question: 'A clock shows 3:00. Angle between hour and minute hands?', type: 'mcq', options: ['60°', '90°', '120°', '45°'], correctAnswer: '90°' },
      { question: 'If MOTHER is coded as NPUIFS, how is FATHER coded?', type: 'mcq', options: ['GBUIFS', 'GAUIFS', 'GBVIFS', 'GBUISG'], correctAnswer: 'GBUIFS' }
    ]
  },
  {
    topic: 'verbal',
    category: 'Verbal Ability',
    title: 'Verbal Ability & English',
    questions: [
      { question: 'Choose the correct synonym for "Eloquent":', type: 'mcq', options: ['Clumsy', 'Well-spoken', 'Silent', 'Angry'], correctAnswer: 'Well-spoken' },
      { question: 'The antonym of "Benevolent" is:', type: 'mcq', options: ['Kind', 'Friendly', 'Malevolent', 'Generous'], correctAnswer: 'Malevolent' },
      { question: 'Select the correct form: "She __ to school every day."', type: 'mcq', options: ['go', 'goes', 'going', 'gone'], correctAnswer: 'goes' },
      { question: 'Which sentence is grammatically correct?', type: 'mcq', options: ['He don\'t know', 'He doesn\'t knows', 'He doesn\'t know', 'He do not knows'], correctAnswer: 'He doesn\'t know' },
      { question: '"Bring to light" means:', type: 'mcq', options: ['To illuminate', 'To reveal or disclose', 'To destroy', 'To confuse'], correctAnswer: 'To reveal or disclose' },
      { question: 'Choose the correct passive: "The cat chased the mouse."', type: 'mcq', options: ['The mouse was chasing the cat', 'The mouse was chased by the cat', 'The cat was chased by mouse', 'Mouse chased by cat'], correctAnswer: 'The mouse was chased by the cat' },
      { question: 'Identify the noun in: "Reading is her hobby."', type: 'mcq', options: ['is', 'her', 'Reading', 'hobby'], correctAnswer: 'Reading' },
      { question: 'Find the odd one: Violet, Indigo, Orange, Piano', type: 'mcq', options: ['Violet', 'Indigo', 'Orange', 'Piano'], correctAnswer: 'Piano' },
      { question: '"At the drop of a hat" means:', type: 'mcq', options: ['Wearing a hat', 'Immediately, without hesitation', 'Slowly declining', 'Accidentally'], correctAnswer: 'Immediately, without hesitation' },
      { question: 'Choose the correct spelling:', type: 'mcq', options: ['Accomodate', 'Accommodate', 'Accommadate', 'Acomodate'], correctAnswer: 'Accommodate' },
      { question: 'The sentence "Unless you work hard, you will fail" implies:', type: 'mcq', options: ['Cause-effect', 'Contrast', 'Condition', 'Reason'], correctAnswer: 'Condition' },
      { question: '"Prodigal" means:', type: 'mcq', options: ['Thrifty', 'Wastefully extravagant', 'Careful', 'Brilliant'], correctAnswer: 'Wastefully extravagant' },
      { question: 'Fill in: "The team __ playing well today."', type: 'mcq', options: ['is', 'are', 'were', 'was'], correctAnswer: 'is' },
      { question: 'Identify the adverb: "She runs quickly."', type: 'mcq', options: ['She', 'runs', 'quickly', 'None'], correctAnswer: 'quickly' },
      { question: '"Bite the bullet" means:', type: 'mcq', options: ['Eating fast', 'Enduring pain stoically', 'Fighting someone', 'Starting an argument'], correctAnswer: 'Enduring pain stoically' },
      { question: 'Choose the correct question tag: "You are a doctor, __?"', type: 'mcq', options: ['isn\'t it', 'are you', 'aren\'t you', 'don\'t you'], correctAnswer: 'aren\'t you' },
      { question: 'What is a "Paradox"?', type: 'mcq', options: ['A contradictory statement that might be true', 'A simple statement', 'Metaphor', 'Rhyming phrase'], correctAnswer: 'A contradictory statement that might be true' },
      { question: 'Select the meaning of "Ubiquitous":', type: 'mcq', options: ['Rare', 'Present everywhere', 'Invisible', 'Dangerous'], correctAnswer: 'Present everywhere' },
      { question: '"The pen is mightier than the sword" is an example of:', type: 'mcq', options: ['Simile', 'Metaphor', 'Alliteration', 'Hyperbole'], correctAnswer: 'Metaphor' },
      { question: 'Spot the error: "One of my friend are coming."', type: 'mcq', options: ['One of', 'my friend', 'are coming', 'No error'], correctAnswer: 'are coming' }
    ]
  },
  {
    topic: 'c',
    category: 'Programming Languages',
    title: 'C Programming',
    questions: [
      { question: 'What is the keyword for a constant in C?', type: 'mcq', options: ['final', 'const', 'static', 'fixed'], correctAnswer: 'const' },
      { question: 'What is the size of char in C?', type: 'mcq', options: ['1 byte', '2 bytes', '4 bytes', '8 bytes'], correctAnswer: '1 byte' },
      { question: 'Which function is used to free memory in C?', type: 'mcq', options: ['delete', 'free', 'release', 'remove'], correctAnswer: 'free' },
      { question: 'What does scanf("%d", &x) do?', type: 'mcq', options: ['Prints x', 'Reads integer into x', 'Allocates x', 'Deletes x'], correctAnswer: 'Reads integer into x' },
      { question: 'Which header is used for printf?', type: 'mcq', options: ['<iostream>', '<stdio.h>', '<stdlib.h>', '<conio.h>'], correctAnswer: '<stdio.h>' },
      { question: 'What is a pointer in C?', type: 'mcq', options: ['A variable holding a memory address', 'A recursive function', 'A data type', 'A loop'], correctAnswer: 'A variable holding a memory address' },
      { question: 'What is the index of the first element in an array?', type: 'mcq', options: ['1', '0', '-1', 'Any'], correctAnswer: '0' },
      { question: 'Which operator finds the size of a type?', type: 'mcq', options: ['size()', 'length()', 'sizeof', 'count()'], correctAnswer: 'sizeof' },
      { question: 'What is the output of: 5 & 1 in C?', type: 'mcq', options: ['5', '0', '1', '6'], correctAnswer: '1' },
      { question: 'Which loop is exit-controlled?', type: 'mcq', options: ['for', 'while', 'do-while', 'if'], correctAnswer: 'do-while' },
      { question: 'What is the null character in C?', type: 'mcq', options: ["'\\n'", "'\\0'", "'\\t'", "' '"], correctAnswer: "'\\0'" },
      { question: 'What does malloc() return?', type: 'mcq', options: ['int', 'void*', 'char*', 'float'], correctAnswer: 'void*' },
      { question: 'What is the keyword to exit a switch case?', type: 'mcq', options: ['stop', 'exit', 'break', 'return'], correctAnswer: 'break' },
      { question: 'Which keyword defines a user-defined type?', type: 'mcq', options: ['typedef', 'define', 'type', 'var'], correctAnswer: 'typedef' },
      { question: 'What is the extension of a C source file?', type: 'mcq', options: ['.cpp', '.c', '.h', '.obj'], correctAnswer: '.c' },
      { question: 'Which symbol is used for Bitwise OR?', type: 'mcq', options: ['&', '|', '^', '||'], correctAnswer: '|' },
      { question: 'What is a structure in C?', type: 'mcq', options: ['A function', 'An array', 'A collection of different data types', 'A loop'], correctAnswer: 'A collection of different data types' },
      { question: 'What is the effect of #define?', type: 'mcq', options: ['Variable declaration', 'Macro substitution', 'Function call', 'Comment'], correctAnswer: 'Macro substitution' },
      { question: 'Which function finds the length of a string?', type: 'mcq', options: ['strlen()', 'length()', 'size()', 'strsize()'], correctAnswer: 'strlen()' },
      { question: 'What is the entry point of a C program?', type: 'mcq', options: ['start()', 'begin()', 'main()', 'run()'], correctAnswer: 'main()' }
    ]
  },
  {
    topic: 'dp',
    category: 'Data Structures & Algorithms',
    title: 'Dynamic Programming',
    questions: [
      { question: 'What is the core principle of DP?', type: 'mcq', options: ['Sorting', 'Breaking into subproblems and storing results', 'Randomization', 'Full scan'], correctAnswer: 'Breaking into subproblems and storing results' },
      { question: 'Storing subproblem results is called?', type: 'mcq', options: ['Hashing', 'Memoization', 'Scanning', 'Recursion'], correctAnswer: 'Memoization' },
      { question: 'Which approach is Top-Down?', type: 'mcq', options: ['Iterative', 'Recursive with Memoization', 'Sorting', 'Hashing'], correctAnswer: 'Recursive with Memoization' },
      { question: 'Which approach is Bottom-Up?', type: 'mcq', options: ['Tabulation', 'Recursion', 'Backtracking', 'DFS'], correctAnswer: 'Tabulation' },
      { question: 'Time complexity of Fibonacci using DP?', type: 'mcq', options: ['O(2ⁿ)', 'O(n²)', 'O(n)', 'O(log n)'], correctAnswer: 'O(n)' },
      { question: 'Which problem uses DP?', type: 'mcq', options: ['Binary Search', 'Knapsack', 'QuickSort', 'BFS'], correctAnswer: 'Knapsack' },
      { question: 'What is the optimal substructure?', type: 'mcq', options: ['Optimal solution to local parts leads to global optimal', 'Random data', 'Sorted data', 'No subproblems'], correctAnswer: 'Optimal solution to local parts leads to global optimal' },
      { question: 'Longest Common Subsequence is solved using?', type: 'mcq', options: ['Greedy', 'DP', 'Divide & Conquer', 'Backtracking'], correctAnswer: 'DP' },
      { question: 'Matrix Chain Multiplication is an example of?', type: 'mcq', options: ['Sorting', 'DP', 'Hashing', 'Greedy'], correctAnswer: 'DP' },
      { question: 'What does "Overlapping Subproblems" mean?', type: 'mcq', options: ['Problems are sorted', 'Subproblems are computed multiple times', 'No subproblems', 'Problems are independent'], correctAnswer: 'Subproblems are computed multiple times' },
      { question: '0/1 Knapsack is solved in O(nW) time. W represents?', type: 'mcq', options: ['Weight capacity', 'Number of items', 'Speed', 'Memory'], correctAnswer: 'Weight capacity' },
      { question: 'What is the difference between Greedy and DP?', type: 'mcq', options: ['Greedy is always better', 'DP re-evaluates decisions, Greedy makes best local choice once', 'No difference', 'Greedy uses recursion'], correctAnswer: 'DP re-evaluates decisions, Greedy makes best local choice once' },
      { question: 'Floyd-Warshall algorithm uses?', type: 'mcq', options: ['Greedy', 'DP', 'BFS', 'DFS'], correctAnswer: 'DP' },
      { question: 'Longest Increasing Subsequence complexity?', type: 'mcq', options: ['O(n)', 'O(n²)', 'O(n³)', 'O(log n)'], correctAnswer: 'O(n²)' },
      { question: 'Can DP reduce space complexity?', type: 'mcq', options: ['No', 'Yes, using rolling arrays', 'Always', 'Only for sorting'], correctAnswer: 'Yes, using rolling arrays' },
      { question: 'Maximum Subarray Sum (Kadane\'s) is a form of?', type: 'mcq', options: ['Sorting', 'DP', 'Greedy', 'BFS'], correctAnswer: 'DP' },
      { question: 'Edit Distance problem uses?', type: 'mcq', options: ['Divide and Conquer', 'DP', 'Randomization', 'Greedy'], correctAnswer: 'DP' },
      { question: 'What is the space complexity of standard 2D LCS?', type: 'mcq', options: ['O(n)', 'O(m*n)', 'O(1)', 'O(log n)'], correctAnswer: 'O(m*n)' },
      { question: 'Bellman-Ford algorithm uses?', type: 'mcq', options: ['BFS', 'Greedy', 'DP', 'Hashing'], correctAnswer: 'DP' },
      { question: 'Which data structure is usually used for Tabulation?', type: 'mcq', options: ['Queue', 'Stack', 'Array/Table', 'Tree'], correctAnswer: 'Array/Table' }
    ]
  }
];

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Seed: Connected');

  await PracticeTest.deleteMany({});
  await Recruiter.deleteMany({});
  await Assessment.deleteMany({});

  await PracticeTest.insertMany(practiceData);
  console.log('✅ Practice tests seeded');

  // Seed a demo recruiter
  const recruiter = new Recruiter({
    name: 'Demo Recruiter',
    email: 'recruiter@demo.com',
    password: 'demo1234',
    company: 'TechCorp'
  });
  await recruiter.save();
  console.log('✅ Demo recruiter seeded (email: recruiter@demo.com, password: demo1234)');

  // Seed a demo assessment
  const assessment = new Assessment({
    assessmentId: 'TECH01',
    companyName: 'TechCorp',
    title: 'Frontend Developer Assessment',
    duration: 60,
    recruiterEmail: 'recruiter@demo.com',
    questions: [
      { question: 'What does HTML stand for?', type: 'mcq', options: ['Hyper Text Markup Language', 'High Transfer Markup Language', 'Hyper Type Method Language', 'Hyper Text Method Link'], correctAnswer: 'Hyper Text Markup Language' },
      { question: 'Which JavaScript method is used to round a number to the nearest integer?', type: 'mcq', options: ['Math.round()', 'Math.floor()', 'Math.ceil()', 'Math.abs()'], correctAnswer: 'Math.round()' },
      { question: 'What is the CSS box model composed of?', type: 'subjective', options: [], correctAnswer: 'Content, Padding, Border, Margin' },
      { question: 'Write a JavaScript function to reverse a string.', type: 'coding', options: [], codeTemplate: '// Write your solution here\nfunction reverseString(str) {\n  // your code\n}', correctAnswer: '' }
    ]
  });
  await assessment.save();
  console.log('✅ Demo assessment seeded (ID: TECH01, Company: TechCorp)');

  mongoose.disconnect();
  console.log('🎉 Seed complete');
}).catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
