const quizQuestions = require('../data/quizQuestions.json');
const SkillProgress = require('../models/SkillProgress');

exports.getQuestions = async (req, res) => {
  const questions = quizQuestions.map(({ id, category, question, options }) => ({
    id, category, question, options
  }));
  res.json({ success: true, questions });
};

exports.submitQuiz = async (req, res, next) => {
  try {
    const { answers = {} } = req.body;
    let correct = 0;
    const feedback = quizQuestions.map(q => {
      const userAnswer = answers[q.id];
      const isCorrect = userAnswer === q.answer;
      if (isCorrect) correct++;
      return {
        id: q.id,
        question: q.question,
        category: q.category,
        yourAnswer: q.options[userAnswer] ?? 'Not answered',
        correctAnswer: q.options[q.answer],
        isCorrect,
        explanation: q.explanation
      };
    });

    const score = Math.round((correct / quizQuestions.length) * 100);
    const passed = score >= 60;

    // Save quiz score to progress if authenticated
    if (req.user) {
      const progress = await SkillProgress.findOne({ user: req.user._id });
      if (progress) {
        progress.quizScores.push({
          category: 'general',
          score,
          total: quizQuestions.length,
          passed
        });

        // Add verified skills for correctly answered categories
        if (passed) {
          const verifiedCategories = new Set(feedback.filter(f => f.isCorrect).map(f => f.category));
          for (const cat of verifiedCategories) {
            const exists = progress.verifiedSkills.find(v => v.skillName.toLowerCase() === cat.toLowerCase());
            if (!exists) {
              progress.verifiedSkills.push({ skillName: cat, score });
            }
          }
        }

        // Recalculate progress score
        const avgQuizScore = progress.quizScores.reduce((sum, q) => sum + q.score, 0) / progress.quizScores.length;
        const certBonus = progress.certificates.length * 5;
        const skillBonus = progress.verifiedSkills.length * 3;
        progress.progressScore = Math.min(100, Math.round(avgQuizScore * 0.5 + certBonus + skillBonus));

        await progress.save();
      }
    }

    res.json({
      success: true,
      score,
      correct,
      total: quizQuestions.length,
      passed,
      grade: passed ? 'PASS' : 'FAIL',
      feedback
    });
  } catch (error) {
    next(error);
  }
};
