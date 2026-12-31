package com.careerforge.ai;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.*;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

@RestController
@RequestMapping("/api/ai")
public class AiController {
    private final String apiKey;
    private final String apiUrl;
    private final String model;

    public AiController(@Value("${careerforge.ai.api-key}") String apiKey,
                        @Value("${careerforge.ai.api-url}") String apiUrl,
                        @Value("${careerforge.ai.model}") String model) {
        this.apiKey=apiKey; this.apiUrl=apiUrl; this.model=model;
    }
    private static final List<String> SKILLS = List.of(
            "Java","Spring","Spring Boot","REST","SQL","PostgreSQL","React","TypeScript","JavaScript",
            "Docker","Kubernetes","AWS","Git","Python","Node.js","Linux","Data Structures","Algorithms");

    public record ResumeAnalysis(int matchScore, List<String> matchingSkills, List<String> missingSkills,
                                 List<String> improvements, List<String> atsChecks, List<String> questions) {}

    @PostMapping(value="/resume/analyze", consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResumeAnalysis analyze(@RequestParam("resume") MultipartFile resume,
                                  @RequestParam("jobDescription") String jobDescription) throws IOException {
        String text;
        try (PDDocument document=Loader.loadPDF(resume.getBytes())) {
            text=new PDFTextStripper().getText(document);
        }
        return analyzeText(text, jobDescription);
    }

    @PostMapping("/analyze")
    public ResumeAnalysis analyzeText(@RequestParam("resumeText") String resumeText,
                                      @RequestParam("jobDescription") String jobDescription) {
        var source=(resumeText+" "+jobDescription).toLowerCase(Locale.ROOT);
        var matches=new ArrayList<String>();
        var missing=new ArrayList<String>();
        for(var skill:SKILLS) {
            boolean inJob=source.contains(skill.toLowerCase(Locale.ROOT));
            boolean inResume=resumeText.toLowerCase(Locale.ROOT).contains(skill.toLowerCase(Locale.ROOT));
            if(inJob && inResume) matches.add(skill);
            if(inJob && !inResume) missing.add(skill);
        }
        if(matches.isEmpty()) matches= new ArrayList<>(List.of("Communication","Problem solving"));
        int score=Math.min(96, 48 + matches.size()*8 - Math.max(0, missing.size()-2)*3);
        var improvements=new ArrayList<>(List.of(
                "Add measurable outcomes to your experience bullets",
                "Mirror the job description's exact skill terminology",
                "Lead each bullet with an action verb and quantify impact"));
        var ats=List.of(
                resumeText.length()<500?"Resume text appears short":"Resume has substantial content",
                "Use standard section headings and avoid images for ATS parsing",
                "Include keywords naturally, rather than keyword stuffing");
        var questions=missing.stream().limit(3).map(skill -> "How would you apply "+skill+" to this role?").toList();
        return new ResumeAnalysis(score,matches,missing,improvements,ats,questions);
    }

    @PostMapping("/assistant")
    public Map<String,Object> assistant(@RequestBody Map<String,String> body) {
        String question=body.getOrDefault("question","What should I do next?");
        String aiAnswer=callProvider("""
                You are CareerForge, a practical career assistant.
                User question: %s
                Give a concise, actionable answer with a short next-step plan.
                """.formatted(question));
        if(aiAnswer!=null) return Map.of("answer",aiAnswer,"question",question,
                "suggestions",List.of("Follow up with the most recent recruiter",
                        "Complete one mock technical interview","Tailor the top skill gap into your resume"));
        return Map.of("answer","Your strongest next step is to follow up on applications older than 7 days, "
                + "add missing skills to two recent projects, and schedule focused interview practice.",
                "question",question,"suggestions",List.of(
                        "Follow up with the most recent recruiter",
                        "Complete one mock technical interview",
                        "Tailor the top skill gap into your resume"));
    }

    private String callProvider(String prompt) {
        if(apiKey==null || apiKey.isBlank()) return null;
        try {
            String payload="{\"model\":\""+escape(model)+"\",\"temperature\":0.3,\"messages\":["
                    +"{\"role\":\"system\",\"content\":\"Return direct, career-focused guidance. Do not invent personal application data.\"},"
                    +"{\"role\":\"user\",\"content\":\""+escape(prompt)+"\"}]}";
            var request=HttpRequest.newBuilder(URI.create(apiUrl))
                    .header("Authorization","Bearer "+apiKey)
                    .header("Content-Type","application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(payload))
                    .build();
            var response=HttpClient.newHttpClient().send(request,HttpResponse.BodyHandlers.ofString());
            if(response.statusCode()!=200) return null;
            var body=response.body();
            int contentMarker=body.indexOf("\"content\":\"");
            if(contentMarker<0) return null;
            int start=contentMarker+11;
            int end=start;
            while(end<body.length()) {
                if(body.charAt(end)=='"' && (end==0 || body.charAt(end-1)!='\\')) break;
                end++;
            }
            return unescape(body.substring(start,end));
        } catch(Exception e) {
            return null;
        }
    }
    private String escape(String value) {
        return value.replace("\\","\\\\").replace("\"","\\\"").replace("\n","\\n").replace("\r","\\r");
    }
    private String unescape(String value) {
        return value.replace("\\n","\n").replace("\\r","\r").replace("\\\"","\"").replace("\\\\","\\");
    }
}
