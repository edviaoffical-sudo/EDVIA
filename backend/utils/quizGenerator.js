
const questionBanks = {
  python: [
    {
      questionText: 'Which keyword is used to define a function in Python?',
      options: ['function', 'def', 'fun', 'define'],
      correctAnswer: 1,
      marks: 1
    },
    {
      questionText: 'Which data type stores True or False values?',
      options: ['int', 'str', 'bool', 'list'],
      correctAnswer: 2,
      marks: 1
    },
    {
      questionText: 'Which symbol is used for comments in Python?',
      options: ['//', '#', '/*', '--'],
      correctAnswer: 1,
      marks: 1
    },
    {
      questionText: 'Which function displays output in Python?',
      options: ['input()', 'print()', 'display()', 'show()'],
      correctAnswer: 1,
      marks: 1
    },
    {
      questionText: 'Which collection stores items as key-value pairs?',
      options: ['List', 'Tuple', 'Dictionary', 'Set'],
      correctAnswer: 2,
      marks: 1
    },
    {
      questionText: 'Which loop is commonly used to iterate over a sequence?',
      options: ['for', 'switch', 'case', 'repeat'],
      correctAnswer: 0,
      marks: 1
    },
    {
      questionText: 'Which operator is used for exponentiation in Python?',
      options: ['^', '**', '//', '%'],
      correctAnswer: 1,
      marks: 1
    },
    {
      questionText: 'What does len() return?',
      options: [
        'The data type',
        'The length of an object',
        'The largest value',
        'The memory address'
      ],
      correctAnswer: 1,
      marks: 1
    },
    {
      questionText: 'Which statement handles exceptions in Python?',
      options: ['if-else', 'try-except', 'for-in', 'def-return'],
      correctAnswer: 1,
      marks: 1
    },
    {
      questionText: 'Which keyword is used to create a class in Python?',
      options: ['object', 'struct', 'class', 'new'],
      correctAnswer: 2,
      marks: 1
    }
  ],

  java: [
    {
      questionText: 'Which keyword is used to define a class in Java?',
      options: ['class', 'define', 'struct', 'object'],
      correctAnswer: 0,
      marks: 1
    },
    {
      questionText: 'Which method is the entry point of a Java application?',
      options: ['start()', 'run()', 'main()', 'execute()'],
      correctAnswer: 2,
      marks: 1
    },
    {
      questionText: 'Which keyword creates an object in Java?',
      options: ['class', 'this', 'new', 'static'],
      correctAnswer: 2,
      marks: 1
    },
    {
      questionText: 'Which data type stores whole numbers?',
      options: ['double', 'int', 'boolean', 'char'],
      correctAnswer: 1,
      marks: 1
    },
    {
      questionText: 'Which keyword is used for inheritance in Java?',
      options: ['implements', 'extends', 'inherits', 'superclass'],
      correctAnswer: 1,
      marks: 1
    },
    {
      questionText: 'Which symbol ends most Java statements?',
      options: [':', '.', ';', ','],
      correctAnswer: 2,
      marks: 1
    },
    {
      questionText: 'Which keyword prevents a variable from being reassigned?',
      options: ['static', 'final', 'private', 'void'],
      correctAnswer: 1,
      marks: 1
    },
    {
      questionText: 'Which type stores true or false values?',
      options: ['int', 'String', 'boolean', 'float'],
      correctAnswer: 2,
      marks: 1
    },
    {
      questionText: 'Which concept allows the same method name with different parameters?',
      options: ['Inheritance', 'Overloading', 'Encapsulation', 'Abstraction'],
      correctAnswer: 1,
      marks: 1
    },
    {
      questionText: 'Which keyword is used to create a subclass relationship?',
      options: ['extends', 'import', 'package', 'return'],
      correctAnswer: 0,
      marks: 1
    }
  ]
}

// SHUFFLE QUESTIONS
function shuffleQuestions(questions) {
  const shuffled = [...questions]

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }

  return shuffled
}

// GENERATE COURSE QUIZ
function generateCourseQuiz(course) {
  const courseName = `${course.title} ${course.category}`.toLowerCase()

  let selectedBank = questionBanks.python

  if (courseName.includes('java')) {
    selectedBank = questionBanks.java
  } else if (courseName.includes('python')) {
    selectedBank = questionBanks.python
  }

  return shuffleQuestions(selectedBank).slice(0, 10)
}

module.exports = { generateCourseQuiz }
