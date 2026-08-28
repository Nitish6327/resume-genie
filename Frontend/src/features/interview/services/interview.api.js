import axios from 'axios'

const api = axios.create({
    baseURL: 'http://localhost:3000',
    withCredentials: true,
})

export const getInterviewReport = async ({ jobDescription, selfDescription, resumeFile }) => {
    const formData = new FormData()
    formData.append("jobDescription", jobDescription)
    formData.append("selfDescription", selfDescription)
    formData.append("resume", resumeFile)

    const response = await api.post(`/api/interview/`, formData, {
        headers: {
            "Content-Type": "multipart/form-data"
        }
    })

    // ✅ FIX: handle either a wrapped or unwrapped response shape
    return response.data.interviewReport ?? response.data
}

export const getInterviewReportById = async (interviewId) => {
    const response = await api.get(`/api/interview/report/${interviewId}`)

    // ✅ FIX: unwrap the same way as getInterviewReport, in case this endpoint
    // wraps the report differently (e.g. { interviewReport: {...} } vs raw object)
    return response.data.interviewReport ?? response.data
}

export const getAllInterviewReports = async () => {
    const response = await api.get("/api/interview")
    return response.data
}