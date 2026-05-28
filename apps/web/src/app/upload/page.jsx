import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import Pill from "@/components/Pill";
import useUser from "@/utils/useUser";
import useUpload from "@/utils/useUpload";
import { computeSha256, fileToDataUrl } from "@/utils/uploadFileWithHash";
import {
  Upload as UploadIcon,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Sparkles,
  ArrowRight,
} from "lucide-react";

export default function UploadPage() {
  const { data: user, loading } = useUser();
  const [upload, { loading: uploading }] = useUpload();

  // Step state
  const [step, setStep] = useState(1);
  const [universityId, setUniversityId] = useState("");
  const [programId, setProgramId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [examTypeId, setExamTypeId] = useState("");
  const [year, setYear] = useState(new Date().getFullYear());
  const [semester, setSemester] = useState(1);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState(null);
  const [fileUrl, setFileUrl] = useState("");
  const [fileHash, setFileHash] = useState("");
  const [mimeType, setMimeType] = useState("");
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrSuggestion, setOcrSuggestion] = useState(null);
  const [error, setError] = useState(null);
  const [submittedPaperId, setSubmittedPaperId] = useState(null);

  // Pre-select course from URL ?courseId=
  useEffect(() => {
    const url = new URL(window.location.href);
    const cid = url.searchParams.get("courseId");
    if (cid) {
      setCourseId(cid);
      setStep(2);
      fetch(`/api/courses/${cid}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.course) {
            setUniversityId(String(d.course.university_id));
            setProgramId(String(d.course.program_id));
            setSemester(d.course.semester_number || 1);
          }
        })
        .catch(() => {});
    }
  }, []);

  const { data: uniData } = useQuery({
    queryKey: ["universities-all"],
    queryFn: async () => (await fetch("/api/universities")).json(),
  });
  const { data: progData } = useQuery({
    queryKey: ["programs", universityId],
    queryFn: async () =>
      (await fetch(`/api/universities/${universityId}/programs`)).json(),
    enabled: !!universityId,
  });
  const { data: courseData } = useQuery({
    queryKey: ["courses", programId],
    queryFn: async () =>
      (await fetch(`/api/programs/${programId}/courses`)).json(),
    enabled: !!programId,
  });
  const { data: examTypesData } = useQuery({
    queryKey: ["examTypes"],
    queryFn: async () => (await fetch("/api/exam-types")).json(),
  });

  const handleFile = async (f) => {
    if (!f) return;
    setError(null);
    setFile(f);
    setMimeType(f.type);
    const hash = await computeSha256(f);
    setFileHash(hash);

    // Upload
    const result = await upload({ file: f });
    if (result.error) {
      setError(result.error);
      return;
    }
    setFileUrl(result.url);

    // Try OCR for images
    if (f.type.startsWith("image/")) {
      setOcrLoading(true);
      try {
        const dataUrl = await fileToDataUrl(f);
        const r = await fetch("/api/papers/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: dataUrl }),
        });
        const data = await r.json();
        if (data.suggested) {
          setOcrSuggestion(data.suggested);
          if (
            data.suggested.year &&
            !isNaN(parseInt(data.suggested.year, 10))
          ) {
            setYear(parseInt(data.suggested.year, 10));
          }
          if (data.suggested.semester) {
            const s = parseInt(data.suggested.semester, 10);
            if (!isNaN(s)) setSemester(s);
          }
          if (data.suggested.examType && examTypesData?.examTypes) {
            const match = examTypesData.examTypes.find(
              (e) =>
                e.name.toLowerCase() === data.suggested.examType.toLowerCase(),
            );
            if (match) setExamTypeId(String(match.id));
          }
        }
      } catch {
      } finally {
        setOcrLoading(false);
      }
    }
  };

  const submitMutation = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/papers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: parseInt(courseId, 10),
          examTypeId: parseInt(examTypeId, 10),
          year: parseInt(year, 10),
          semester: parseInt(semester, 10),
          fileUrl,
          fileHashSha256: fileHash,
          mimeType,
          title: title || null,
          notes: notes || null,
        }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Failed");
      return data;
    },
    onSuccess: (data) => setSubmittedPaperId(data.paper.id),
    onError: (err) => setError(err.message),
  });

  if (loading)
    return (
      <div className="min-h-screen bg-white">
        <TopNav />
      </div>
    );
  if (!user) {
    return (
      <div className="min-h-screen bg-white font-inter">
        <TopNav />
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
            Sign in to upload
          </h1>
          <p className="text-sm text-gray-600 mt-2">
            Earn 40% of ad revenue every time someone views your paper.
          </p>
          <a
            href="/account/signin?callbackUrl=/upload"
            className="mt-5 inline-flex items-center gap-2 bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2"
          >
            Sign in
          </a>
        </div>
      </div>
    );
  }

  if (submittedPaperId) {
    return (
      <div className="min-h-screen bg-white font-inter">
        <TopNav />
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <CheckCircle2 className="text-green-500 mx-auto mb-3" size={36} />
          <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
            Paper submitted!
          </h1>
          <p className="text-sm text-gray-600 mt-2 max-w-md mx-auto">
            Your paper is now in peer review. Once 3 students from your
            university approve it, it'll go live and start earning.
          </p>
          <div className="mt-6 flex gap-3 justify-center">
            <a
              href={`/paper/${submittedPaperId}`}
              className="bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2"
            >
              View paper
            </a>
            <a
              href="/dashboard"
              className="bg-blue-50 text-blue-600 text-sm font-medium rounded-md px-4 py-2"
            >
              Go to dashboard
            </a>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-inter">
      <TopNav />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-semibold text-gray-900 tracking-tight">
          Upload a paper
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Earn 40% of ad revenue every time a student unlocks your upload.
        </p>

        {/* Step indicator */}
        <div className="mt-8 flex items-center gap-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="flex items-center gap-2">
              <div
                className={`w-6 h-6 rounded-full text-xs font-semibold flex items-center justify-center ${step >= n ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-500"}`}
              >
                {n}
              </div>
              {n < 4 && (
                <div
                  className={`h-px w-8 ${step > n ? "bg-blue-600" : "bg-gray-200"}`}
                />
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 bg-white border border-gray-200 rounded-xl p-6">
          {step === 1 && (
            <>
              <h2 className="text-base font-semibold text-gray-900">
                Pick the course
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Where does this paper belong?
              </p>
              <div className="mt-4 space-y-3">
                <Select
                  label="University"
                  value={universityId}
                  onChange={(v) => {
                    setUniversityId(v);
                    setProgramId("");
                    setCourseId("");
                  }}
                  options={(uniData?.universities || []).map((u) => ({
                    value: u.id,
                    label: u.name,
                  }))}
                />
                <Select
                  label="Program"
                  value={programId}
                  onChange={(v) => {
                    setProgramId(v);
                    setCourseId("");
                  }}
                  options={(progData?.programs || []).map((p) => ({
                    value: p.id,
                    label: p.name,
                  }))}
                  disabled={!universityId}
                />
                <Select
                  label="Course"
                  value={courseId}
                  onChange={setCourseId}
                  options={(courseData?.courses || []).map((c) => ({
                    value: c.id,
                    label: `${c.code} · ${c.name}`,
                  }))}
                  disabled={!programId}
                />
                <div className="text-xs text-gray-500">
                  Missing your university, program, or course?{" "}
                  <a href="/browse" className="text-blue-600 font-medium">
                    Add it from the browse page.
                  </a>
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setStep(2)}
                  disabled={!courseId}
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-md px-4 py-2"
                >
                  Next <ArrowRight size={14} />
                </button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="text-base font-semibold text-gray-900">
                Upload the file
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                PDF or image. We'll check for duplicates automatically.
              </p>
              <div className="mt-4">
                {!file ? (
                  <label className="border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center cursor-pointer hover:bg-gray-50 transition-colors">
                    <UploadIcon size={28} className="text-gray-400 mb-2" />
                    <div className="text-sm font-medium text-gray-900">
                      Click to choose a file
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      PDF, JPG, PNG up to 20MB
                    </div>
                    <input
                      type="file"
                      accept=".pdf,image/*"
                      className="hidden"
                      onChange={(e) => handleFile(e.target.files?.[0])}
                    />
                  </label>
                ) : (
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center gap-3">
                    <FileText className="text-gray-500" size={20} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">
                        {file.name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {(file.size / 1024).toFixed(0)} KB · {mimeType}
                      </div>
                      {uploading && (
                        <div className="text-xs text-blue-600 mt-1">
                          Uploading…
                        </div>
                      )}
                      {fileUrl && !uploading && (
                        <div className="text-xs text-green-600 mt-1">
                          Uploaded ✓
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        setFile(null);
                        setFileUrl("");
                        setFileHash("");
                        setOcrSuggestion(null);
                      }}
                      className="text-xs text-gray-500 hover:text-gray-700"
                    >
                      Change
                    </button>
                  </div>
                )}
                {ocrLoading && (
                  <div className="mt-3 text-xs text-blue-600 flex items-center gap-1.5">
                    <Sparkles size={12} /> Reading the paper to suggest details…
                  </div>
                )}
                {ocrSuggestion && !ocrLoading && (
                  <div className="mt-3 bg-blue-50 border border-blue-200 rounded-md p-3 text-xs text-blue-700">
                    <div className="font-medium flex items-center gap-1.5 mb-1">
                      <Sparkles size={12} /> AI suggested:
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {ocrSuggestion.courseCode && (
                        <Pill>Code: {ocrSuggestion.courseCode}</Pill>
                      )}
                      {ocrSuggestion.examType && (
                        <Pill>{ocrSuggestion.examType}</Pill>
                      )}
                      {ocrSuggestion.year && (
                        <Pill>Year: {ocrSuggestion.year}</Pill>
                      )}
                      {ocrSuggestion.semester && (
                        <Pill>Sem: {ocrSuggestion.semester}</Pill>
                      )}
                    </div>
                  </div>
                )}
                {error && (
                  <div className="mt-3 text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                    {error}
                  </div>
                )}
              </div>
              <div className="mt-6 flex justify-between">
                <button
                  onClick={() => setStep(1)}
                  className="text-sm text-gray-600 px-3 py-2 rounded-md hover:bg-gray-50"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  disabled={!fileUrl}
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-md px-4 py-2"
                >
                  Next <ArrowRight size={14} />
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="text-base font-semibold text-gray-900">
                Confirm details
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                All fields are required to keep the library organized.
              </p>
              <div className="mt-4 space-y-3">
                <Select
                  label="Exam type"
                  value={examTypeId}
                  onChange={setExamTypeId}
                  options={(examTypesData?.examTypes || []).map((e) => ({
                    value: e.id,
                    label: e.name,
                  }))}
                />
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">
                      Academic year
                    </label>
                    <input
                      type="number"
                      min="2000"
                      max={new Date().getFullYear() + 1}
                      value={year}
                      onChange={(e) =>
                        setYear(parseInt(e.target.value, 10) || "")
                      }
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">
                      Semester
                    </label>
                    <select
                      value={semester}
                      onChange={(e) =>
                        setSemester(parseInt(e.target.value, 10))
                      }
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md bg-white"
                    >
                      {[...Array(10)].map((_, i) => (
                        <option key={i + 1} value={i + 1}>
                          Semester {i + 1}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">
                    Title (optional)
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md"
                    placeholder="e.g. CAT 1 — Set A"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">
                    Notes (optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={2}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md"
                    placeholder="Anything reviewers should know?"
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-between">
                <button
                  onClick={() => setStep(2)}
                  className="text-sm text-gray-600 px-3 py-2 rounded-md hover:bg-gray-50"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(4)}
                  disabled={!examTypeId || !year || !semester}
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-md px-4 py-2"
                >
                  Next <ArrowRight size={14} />
                </button>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <h2 className="text-base font-semibold text-gray-900">
                Review & submit
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Your paper will enter peer review.
              </p>
              <div className="mt-4 space-y-2 text-sm">
                <RowKv label="File" value={file?.name} />
                <RowKv
                  label="Course"
                  value={
                    (courseData?.courses || []).find(
                      (c) => String(c.id) === String(courseId),
                    )?.code
                  }
                />
                <RowKv
                  label="Exam type"
                  value={
                    (examTypesData?.examTypes || []).find(
                      (e) => String(e.id) === String(examTypeId),
                    )?.name
                  }
                />
                <RowKv label="Year" value={year} />
                <RowKv label="Semester" value={semester} />
                {title && <RowKv label="Title" value={title} />}
              </div>
              {error && (
                <div className="mt-4 text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2 flex items-start gap-2">
                  <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <div className="mt-6 flex justify-between">
                <button
                  onClick={() => setStep(3)}
                  className="text-sm text-gray-600 px-3 py-2 rounded-md hover:bg-gray-50"
                >
                  Back
                </button>
                <button
                  onClick={() => submitMutation.mutate()}
                  disabled={submitMutation.isPending}
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-md px-4 py-2"
                >
                  {submitMutation.isPending
                    ? "Submitting…"
                    : "Submit for review"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}

function Select({ label, value, onChange, options, disabled }) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-500 mb-1 block">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md bg-white disabled:bg-gray-50 disabled:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
      >
        <option value="">— Select —</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function RowKv({ label, value }) {
  return (
    <div className="flex justify-between py-2 border-b border-gray-100 last:border-b-0">
      <span className="text-xs font-medium text-gray-500">{label}</span>
      <span className="text-sm text-gray-900 font-medium">{value || "—"}</span>
    </div>
  );
}
