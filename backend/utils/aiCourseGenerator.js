
const { generateAIText } = require('./openRouterService')

function parseAIJSON(response) {
  if (typeof response !== 'string' || !response.trim()) {
    throw new Error('AI returned an empty response.')
  }

  const cleaned = response
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim()

  const start = cleaned.indexOf('{')
  const end = cleaned.lastIndexOf('}')

  if (start === -1 || end === -1) {
    throw new Error('AI returned incomplete JSON.')
  }

  try {
    return JSON.parse(cleaned.slice(start, end + 1))
  } catch {
    throw new Error('AI returned invalid JSON.')
  }
}

// Local fallback course content
function generateLocalCourse({
  topic,
  targetAudience,
  level
}) {
  const cleanTopic = topic.trim()

  const lessonTopics = [
    'Introduction and Fundamentals',
    'Core Concepts and Terminology',
    'Essential Tools and Technologies',
    'Installation and Environment Setup',
    'Basic Techniques and Operations',
    'Practical Implementation',
    'Working with Real-World Examples',
    'Advanced Concepts and Techniques',
    'Common Challenges and Solutions',
    'Final Practical Project and Summary'
  ]

  const lessons = lessonTopics.map((name, index) => ({
    title: `${cleanTopic}: ${name}`,
    description: `Understand ${name.toLowerCase()} in ${cleanTopic} through clear explanations and practical examples.`,
    learningObjectives: [
      `Understand ${name.toLowerCase()} in ${cleanTopic}.`,
      `Apply the concepts of ${cleanTopic} in practical situations.`
    ],
    videoUrl: '',
    pdfUrl: '',
    resources: [],
    order: index + 1
  }))

  const questions = [
    {
      questionText: `What is the main purpose of learning ${cleanTopic}?`,
      options: [
        'To understand and apply its concepts',
        'To avoid practical learning',
        'To remove all technical knowledge',
        'To stop problem-solving'
      ],
      correctAnswer: 0,
      marks: 1
    },
    {
      questionText: `What should you learn first in ${cleanTopic}?`,
      options: [
        'Advanced topics only',
        'Fundamental concepts',
        'Unrelated subjects',
        'Nothing practical'
      ],
      correctAnswer: 1,
      marks: 1
    },
    {
      questionText: `Why are practical examples useful in ${cleanTopic}?`,
      options: [
        'They replace all theory',
        'They make learning confusing',
        'They help apply concepts',
        'They prevent experimentation'
      ],
      correctAnswer: 2,
      marks: 1
    },
    {
      questionText: `What is a good way to improve your skills in ${cleanTopic}?`,
      options: [
        'Avoid practice',
        'Memorize without understanding',
        'Skip the fundamentals',
        'Practice regularly'
      ],
      correctAnswer: 3,
      marks: 1
    },
    {
      questionText: `What should you do when facing a problem in ${cleanTopic}?`,
      options: [
        'Analyze the problem and test solutions',
        'Ignore the problem',
        'Stop learning',
        'Choose a random answer'
      ],
      correctAnswer: 0,
      marks: 1
    },
    {
      questionText: `Why is understanding terminology important in ${cleanTopic}?`,
      options: [
        'It makes learning unnecessary',
        'It helps understand technical concepts',
        'It removes the need for practice',
        'It replaces every project'
      ],
      correctAnswer: 1,
      marks: 1
    },
    {
      questionText: `How can you check your understanding of ${cleanTopic}?`,
      options: [
        'Avoid assessments',
        'Skip examples',
        'Complete exercises and projects',
        'Ignore feedback'
      ],
      correctAnswer: 2,
      marks: 1
    },
    {
      questionText: `What is the benefit of learning tools related to ${cleanTopic}?`,
      options: [
        'They eliminate all learning',
        'They are always unrelated',
        'They prevent practical work',
        'They support practical implementation'
      ],
      correctAnswer: 3,
      marks: 1
    },
    {
      questionText: `Which approach supports continuous improvement in ${cleanTopic}?`,
      options: [
        'Practice, review and improve',
        'Avoid new concepts',
        'Never review mistakes',
        'Stop experimenting'
      ],
      correctAnswer: 0,
      marks: 1
    },
    {
      questionText: `What is the best outcome of completing a course in ${cleanTopic}?`,
      options: [
        'Avoiding the subject',
        'Applying learned concepts independently',
        'Forgetting the fundamentals',
        'Skipping practical work'
      ],
      correctAnswer: 1,
      marks: 1
    }
  ]

  return {
    course: {
      title: `${cleanTopic} - Complete Learning Course`,
      description: `A ${level.toLowerCase()}-level course designed for ${targetAudience}. Learn ${cleanTopic} through structured lessons, practical examples and guided activities.`,
      category: cleanTopic,
      estimatedDuration: '10 hours',
      learningObjectives: [
        `Understand the fundamentals of ${cleanTopic}.`,
        `Apply important concepts through practical exercises.`,
        `Develop problem-solving skills related to ${cleanTopic}.`
      ],
      level,
      targetAudience,
      lessons
    },

    quiz: {
      title: `${cleanTopic} - Final Assessment`,
      description: `Assessment covering the fundamentals and practical concepts of ${cleanTopic}.`,
      questions
    }
  }
}

async function generateAICourse({
  topic,
  targetAudience = 'Beginners',
  level = 'Beginner',
  lessonCount = 10,
  questionCount = 10
}) {
  if (!topic || typeof topic !== 'string' || !topic.trim()) {
    throw new Error('Please provide a course topic.')
  }

  if (!['Beginner', 'Intermediate', 'Advanced'].includes(level)) {
    throw new Error('Invalid course difficulty level.')
  }

  const cleanTopic = topic.trim()

  console.log('EDVIA: Starting course generation...')

  try {
    console.log('EDVIA: Trying OpenRouter AI generation...')

    const detailsPrompt = `
Create a course about ${cleanTopic}.
Audience: ${targetAudience}
Level: ${level}

Return ONLY valid JSON:
{
  "title": "Course title",
  "description": "Short description",
  "category": "Category",
  "estimatedDuration": "Duration",
  "learningObjectives": ["Objective 1", "Objective 2", "Objective 3"]
}
No markdown or extra text.
`

    const details = parseAIJSON(
      await generateAIText(detailsPrompt, {
        maxTokens: 400,
        timeout: 60000
      })
    )

    if (!details.title || !details.description || !details.category) {
      throw new Error('Incomplete course details.')
    }

    const lessons = []

    const lessonBatches = [
      { start: 1, count: 3 },
      { start: 4, count: 3 },
      { start: 7, count: 2 },
      { start: 9, count: 2 }
    ]

    for (const batch of lessonBatches) {
      const end = batch.start + batch.count - 1

      console.log(`EDVIA: Generating lessons ${batch.start}-${end}...`)

      const prompt = `
Create exactly ${batch.count} lessons for ${details.title}.
Topic: ${cleanTopic}
Level: ${level}
Generate lesson numbers ${batch.start} to ${end}.

Previous lessons:
${lessons.map((item, i) => `${i + 1}. ${item.title}`).join('\n') || 'None'}

Return ONLY JSON:
{
  "lessons": [
    {
      "title": "Lesson title",
      "description": "One short sentence",
      "learningObjectives": ["Objective"]
    }
  ]
}
No markdown or extra text.
`

      const result = parseAIJSON(
        await generateAIText(prompt, {
          maxTokens: 700,
          timeout: 60000
        })
      )

      if (
        !Array.isArray(result.lessons) ||
        result.lessons.length !== batch.count
      ) {
        throw new Error('Invalid AI lesson response.')
      }

      result.lessons.forEach(lesson => {
        if (!lesson.title || !lesson.description) {
          throw new Error('Incomplete AI lesson.')
        }

        lessons.push({
          title: lesson.title,
          description: lesson.description,
          learningObjectives: Array.isArray(lesson.learningObjectives)
            ? lesson.learningObjectives
            : [],
          videoUrl: '',
          pdfUrl: '',
          resources: [],
          order: lessons.length + 1
        })
      })
    }

    const questions = []

    for (const batch of [
      { start: 1, count: 5 },
      { start: 6, count: 5 }
    ]) {
      const end = batch.start + batch.count - 1

      console.log(`EDVIA: Generating questions ${batch.start}-${end}...`)

      const prompt = `
Create exactly ${batch.count} multiple-choice questions.
Course: ${details.title}
Topic: ${cleanTopic}
Level: ${level}

Lessons:
${lessons.map((item, i) => `${i + 1}. ${item.title}`).join('\n')}

Return ONLY JSON:
{
  "questions": [
    {
      "questionText": "Question",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": 0,
      "marks": 1
    }
  ]
}
Use four options and correctAnswer 0, 1, 2 or 3.
No markdown or extra text.
`

      const result = parseAIJSON(
        await generateAIText(prompt, {
          maxTokens: 800,
          timeout: 60000
        })
      )

      if (
        !Array.isArray(result.questions) ||
        result.questions.length !== batch.count
      ) {
        throw new Error('Invalid AI quiz response.')
      }

      result.questions.forEach(question => {
        if (
          !question.questionText ||
          !Array.isArray(question.options) ||
          question.options.length !== 4 ||
          !Number.isInteger(question.correctAnswer) ||
          question.correctAnswer < 0 ||
          question.correctAnswer > 3
        ) {
          throw new Error('Invalid AI quiz question.')
        }

        questions.push({
          questionText: question.questionText,
          options: question.options,
          correctAnswer: question.correctAnswer,
          marks: 1
        })
      })
    }

    if (lessons.length !== 10 || questions.length !== 10) {
      throw new Error('AI did not generate the required content.')
    }

    console.log('EDVIA: AI course generation completed.')

    return {
      course: {
        ...details,
        level,
        targetAudience,
        lessons
      },
      quiz: {
        title: `${details.title} - Final Assessment`,
        description: `Assessment covering all 10 lessons of ${details.title}.`,
        questions
      }
    }

  } catch (error) {
    console.error(
      'EDVIA: AI generation unavailable. Switching to local fallback:',
      error.message
    )

    console.log('EDVIA: Generating course using local fallback...')

    return generateLocalCourse({
      topic: cleanTopic,
      targetAudience,
      level
    })
  }
}

module.exports = {
  generateAICourse
}
