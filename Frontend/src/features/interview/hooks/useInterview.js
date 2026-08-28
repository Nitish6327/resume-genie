import { useState, useCallback, useContext } from 'react'
import { InterviewContext } from '../interview.context'
import {
    getAllInterviewReports,
    getInterviewReportById,
    getInterviewReport,
} from '../services/interview.api'

const normaliseReport = (report) => ({
    ...report,
    matchScore: report.matchScore ?? report.match_score ?? report.score ?? 0,

    technicalQuestions:
        report.technicalQuestions ??
        report.techanicalQuestions ??
        report.technical_questions ??
        [],

    behavioralQuestions:
        report.behavioralQuestions ??
        report.behavioralQuestion ??
        report.behavioral_questions ??
        [],

    // Backend sends { skill, severity } -> component expects { label, severity }
    skillGaps: (
        report.skillGaps ??
        report.skillGap ??
        report.skill_gaps ??
        []
    ).map((item) => ({
        label: item.label ?? item.skill ?? '',
        severity: item.severity ?? 'medium',
    })),

    // Backend sends { day, focus, tasks } -> component expects { day, title, points }
    preparationPlan: (
        report.preparationPlan ??
        report.preparation_plan ??
        report.roadmap ??
        []
    ).map((item) => ({
        day: item.day,
        title: item.title ?? item.focus ?? '',
        points: item.points ?? item.tasks ?? [],
    })),
})

export const useInterview = () => {
    const context = useContext(InterviewContext)
    const [error, setError] = useState('')

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider")
    }

    const { loading, setLoading, report, setReport, reports, setReports } = context

    const generateReport = useCallback(async ({ jobDescription, selfDescription, resumeFile }) => {
        setLoading(true)
        setError('')
        try {
            const newReport = await getInterviewReport({ jobDescription, selfDescription, resumeFile })
            const normalised = normaliseReport(newReport)
            setReport(normalised)
            return normalised
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to generate the interview report.')
        } finally {
            setLoading(false)
        }
    }, [setLoading, setReport])

    const getReportById = useCallback(async (interviewId) => {
        setLoading(true)
        setError('')
        try {
            const interviewReport = await getInterviewReportById(interviewId)
            setReport(normaliseReport(interviewReport))
        } catch (err) {
            setReport(null)
            setError(err.response?.data?.message || 'Unable to load the interview plan.')
        } finally {
            setLoading(false)
        }
    }, [setLoading, setReport])

    const getReports = useCallback(async () => {
        setLoading(true)
        setError('')
        try {
            const allReports = await getAllInterviewReports()
            setReports(allReports.map(normaliseReport))
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to load interview reports.')
        } finally {
            setLoading(false)
        }
    }, [setLoading, setReports])

    return { loading, error, report, reports, generateReport, getReportById, getReports }
}