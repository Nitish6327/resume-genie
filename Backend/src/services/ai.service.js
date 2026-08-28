const { GoogleGenAI } = require("@google/genai");
const puppeteer = require("puppeteer")

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY
});

const interviewReportJsonSchema = {
    type: "object",
    properties: {
        title: {
            type: "string",
            description: "The title of the job for which the interview report is generated"
        },
        matchScore: {
            type: "integer",
            description: "A score between 0 and 100 indicating how well the candidate's profile matches the job description"
        },
        technicalQuestions: {
            type: "array",
            description: "Technical questions that can be asked in the interview along with their intention",
            items: {
                type: "object",
                properties: {
                    question: { type: "string", description: "The technical question that can be asked in the interview" },
                    intention: { type: "string", description: "The intention of the interviewer behind asking this question" },
                    answer: { type: "string", description: "A sample answer to this question, including what points to cover and what approach to take" }
                },
                required: ["question", "intention", "answer"]
            }
        },
        behavioralQuestion: {
            type: "array",
            description: "Behavioral questions that can be asked in the interview",
            items: {
                type: "object",
                properties: {
                    question: { type: "string", description: "The behavioral question that can be asked in the interview" },
                    intention: { type: "string", description: "The intention of the interviewer behind asking this question" },
                    answer: { type: "string", description: "A sample answer to this question, including what points to cover and what approach to take" }
                },
                required: ["question", "intention", "answer"]
            }
        },
        skillGaps: {
            type: "array",
            description: "List of skill gaps in the candidate profile along with their severity",
            items: {
                type: "object",
                properties: {
                    skill: { type: "string", description: "The skill which the candidate is lacking" },
                    severity: { type: "string", enum: ["low", "medium", "high"], description: "The severity of this skill gap" }
                },
                required: ["skill", "severity"]
            }
        },
        preparationPlan: {
            type: "array",
            description: "A day-wise preparation plan for the candidate to effectively prepare for the interview",
            items: {
                type: "object",
                properties: {
                    day: { type: "integer", description: "The day in the preparation plan, starting from 1" },
                    focus: { type: "string", description: "The main focus of this day in the preparation plan" },
                    tasks: {
                        type: "array",
                        items: { type: "string" },
                        description: "List of tasks to be completed on this day"
                    }
                },
                required: ["day", "focus", "tasks"]
            }
        }
    },
    required: ["title", "matchScore", "technicalQuestions", "behavioralQuestion", "skillGaps", "preparationPlan"]
};

async function generateInterviewReport({
    resume,
    selfDescription,
    jobDescription
}) {
    const prompt = `
Generate an interview report for a candidate using the following information.

RESUME:
${resume}

SELF DESCRIPTION:
${selfDescription}

JOB DESCRIPTION:
${jobDescription}

Analyze the candidate's profile against the job description and generate:
1. Match score
2. Technical interview questions
3. Behavioral interview questions
4. Skill gaps
5. Preparation plan
6. Title (a short job title this report is for)
`;

    const maxRetries = 3;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            const response = await ai.models.generateContent({
                model: "gemini-3.5-flash",
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseJsonSchema: interviewReportJsonSchema
                }
            });

            console.log("Gemini raw response:");
            console.log(response.text);

            const report = JSON.parse(response.text);

            console.log("Parsed interview report:");
            console.log(report);

            return report;

        } catch (error) {
            const isOverloaded = error?.status === 503;
            const isLastAttempt = attempt === maxRetries;

            console.error(`Gemini attempt ${attempt} failed:`, error.message || error);

            if (!isOverloaded || isLastAttempt) {
                throw error;
            }

            const delay = attempt * 1500;
            console.log(`Retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
}

async function generatePdfFromHtml({ htmlContent }) {
    const browser = await puppeteer.launch({
        args: ["--no-sandbox", "--disable-setuid-sandbox"]
    });
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "networkidle0" });

    const pdfBuffer = await page.pdf({
        format: "A4",
        printBackground: true,
        margin: { top: "15mm", bottom: "15mm", left: "15mm", right: "15mm" }
    });
    await browser.close();
    return pdfBuffer;
}

const resumePdfJsonSchema = {
    type: "object",
    properties: {
        html: {
            type: "string",
            description: "A complete, self-contained HTML document (including <html>, <head> with inline <style>, and <body>) representing a polished, single-page, ATS-friendly resume, ready to be rendered to PDF by Puppeteer."
        }
    },
    required: ["html"]
};

async function generateResumePdf({ resume, selfDescription, jobDescription }) {
    const prompt = `
You are a professional resume writer. Generate a complete, polished, single-page resume as a full HTML document, tailored to the job description below.

CANDIDATE'S EXISTING RESUME (may be empty):
${resume || "(none provided)"}

CANDIDATE'S SELF DESCRIPTION (may be empty):
${selfDescription || "(none provided)"}

TARGET JOB DESCRIPTION:
${jobDescription}

Requirements for the HTML:
- Return one complete, self-contained HTML document: <html>, <head> with an inline <style> block, and <body>. Do not use external stylesheets, fonts, or images.
- Use clean, professional, ATS-friendly formatting: clear section headings (Summary, Skills, Experience, Education, Projects, etc. as applicable), consistent spacing, readable font sizes (e.g. system font stack).
- Fit comfortably on one A4 page when printed. Keep margins reasonable and avoid oversized headings or excessive whitespace.
- Reorganize and rewrite the candidate's real information from the resume/self description to align with the job description — do not invent employers, degrees, dates, or credentials that weren't provided. If information is missing, omit that section rather than fabricating details.
- Use semantic, simple markup (div/section/h1-h3/ul/li/p) with inline <style> only, no JavaScript.
`;

    const maxRetries = 3;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            const response = await ai.models.generateContent({
                model: "gemini-3.5-flash",
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseJsonSchema: resumePdfJsonSchema
                }
            });

            const { html } = JSON.parse(response.text);
            const pdfBuffer = await generatePdfFromHtml({ htmlContent: html });
            return pdfBuffer;

        } catch (error) {
            const isOverloaded = error?.status === 503;
            const isLastAttempt = attempt === maxRetries;

            console.error(`Gemini resume attempt ${attempt} failed:`, error.message || error);

            if (!isOverloaded || isLastAttempt) {
                throw error;
            }

            const delay = attempt * 1500;
            console.log(`Retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
}

module.exports = { generateInterviewReport, generateResumePdf };