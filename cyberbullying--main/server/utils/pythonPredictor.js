const { spawn } = require('child_process');
const path = require('path');

const runPythonPredictor = (text) => {
  return new Promise((resolve) => {
    const modelScriptPath = path.join(__dirname, '../../model/predict.py');

    // Spawn python process
    const pythonProc = spawn('python3', [modelScriptPath, text], {
      cwd: path.join(__dirname, '../../model')
    });

    let outputData = '';
    let errorData = '';

    pythonProc.stdout.on('data', (data) => {
      outputData += data.toString();
    });

    pythonProc.stderr.on('data', (data) => {
      errorData += data.toString();
    });

    pythonProc.on('close', (code) => {
      if (code === 0 && outputData.trim()) {
        try {
          const parsed = JSON.parse(outputData.trim());
          if (parsed && parsed.label) {
            return resolve(parsed);
          }
        } catch (e) {
          console.warn('Failed to parse python output JSON:', e.message);
        }
      }

      console.warn('Python process execution warning/error:', errorData || `exit code ${code}`);
      
      // Fallback heuristic classification
      const fallbackResult = fallbackClassifier(text);
      resolve(fallbackResult);
    });

    pythonProc.on('error', (err) => {
      console.warn('Error starting python subprocess:', err.message);
      resolve(fallbackClassifier(text));
    });
  });
};

const fallbackClassifier = (text) => {
  const lower = (text || '').toLowerCase();
  
  const hateKeywords = ['religion', 'immigrant', 'subhuman', 'exterminate', 'minority', 'racial', 'banish', 'parasite', 'cleanse', 'ethnic'];
  const cyberbullyingKeywords = ['stupid', 'loser', 'kill yourself', 'ugly', 'die', 'hate you', 'pathetic', 'idiot', 'harass', 'freak', 'disgrace'];

  let isHate = hateKeywords.some(k => lower.includes(k));
  let isBully = cyberbullyingKeywords.some(k => lower.includes(k));

  if (isHate) {
    return {
      text,
      label: 'Hate Speech',
      labelCode: 2,
      confidence: 0.88,
      probabilities: { Normal: 0.05, Cyberbullying: 0.07, "Hate Speech": 0.88 },
      source: 'fallback'
    };
  } else if (isBully) {
    return {
      text,
      label: 'Cyberbullying',
      labelCode: 1,
      confidence: 0.91,
      probabilities: { Normal: 0.04, Cyberbullying: 0.91, "Hate Speech": 0.05 },
      source: 'fallback'
    };
  } else {
    return {
      text,
      label: 'Normal',
      labelCode: 0,
      confidence: 0.95,
      probabilities: { Normal: 0.95, Cyberbullying: 0.03, "Hate Speech": 0.02 },
      source: 'fallback'
    };
  }
};

module.exports = { runPythonPredictor };
