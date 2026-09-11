<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Certificate - {{ $course['title'] }}</title>
    <style>
        @page {
            margin: 0;
        }

        body {
            font-family: 'Helvetica', 'Arial', sans-serif;
            margin: 0;
            padding: 0;
            color: #1f2937;
        }

        .page {
            width: 100%;
            height: 100%;
            padding: 60px;
            box-sizing: border-box;
        }

        .frame {
            border: 10px solid #e0e7ff;
            padding: 50px;
            text-align: center;
            box-sizing: border-box;
        }

        .inner {
            border: 2px dashed #c7d2fe;
            padding: 40px 30px;
        }

        .brand {
            font-size: 20px;
            font-weight: bold;
            color: #111827;
            margin-bottom: 30px;
        }

        .eyebrow {
            font-size: 13px;
            font-weight: bold;
            letter-spacing: 3px;
            text-transform: uppercase;
            color: #4f46e5;
            margin-bottom: 24px;
        }

        .lead {
            font-size: 13px;
            color: #6b7280;
            margin-bottom: 8px;
        }

        .student-name {
            font-size: 34px;
            font-weight: bold;
            color: #111827;
            margin-bottom: 24px;
            font-family: Georgia, 'Times New Roman', serif;
        }

        .course-title {
            font-size: 20px;
            font-weight: bold;
            color: #111827;
            margin-bottom: 16px;
        }

        .instructor {
            font-size: 13px;
            color: #6b7280;
            margin-bottom: 30px;
        }

        .date {
            font-size: 13px;
            color: #6b7280;
        }
    </style>
</head>
<body>
    <div class="page">
        <div class="frame">
            <div class="inner">
                <div class="brand">Scholaris</div>
                <div class="eyebrow">Certificate of Completion</div>
                <p class="lead">This certifies that</p>
                <p class="student-name">{{ $studentName }}</p>
                <p class="lead">has successfully completed the course</p>
                <p class="course-title">{{ $course['title'] }}</p>
                @if ($course['instructor'])
                    <p class="instructor">Instructed by {{ $course['instructor'] }}</p>
                @endif
                <p class="date">{{ $completedAt }}</p>
            </div>
        </div>
    </div>
</body>
</html>
