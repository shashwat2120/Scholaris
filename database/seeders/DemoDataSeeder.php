<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DemoDataSeeder extends Seeder
{
    /** W3C's own official HTML5-video reference sample (Sintel trailer, an
     * open-licensed Blender Foundation film), used across demo "video"
     * lessons so the video player / resume-progress feature has something
     * real to play. Verified reachable at seed time. */
    private const SAMPLE_VIDEO_URL = 'https://media.w3.org/2010/05/sintel/trailer.mp4';

    private const SAMPLE_VIDEO_DURATION = 52;

    /** A real downloadable resource file, checked into storage/app/public,
     * used to demo the "resource" lesson content type. */
    private const SAMPLE_RESOURCE_PATH = 'lessons/resources/git-command-reference.txt';

    public function run(): void
    {
        $categories = collect([
            'Web Development',
            'Data Science',
            'Design',
            'Business',
            'Marketing',
        ])->mapWithKeys(fn ($name) => [
            $name => Category::create(['name' => $name, 'slug' => Str::slug($name)]),
        ]);

        $instructors = $this->createInstructors();
        $students = $this->createStudents();

        $courses = $this->createCourses($instructors, $categories);

        $this->createEnrollments($students, $courses);
    }

    private function createInstructors(): array
    {
        $make = function (string $name, string $email, string $status) {
            $user = User::factory()->create([
                'name' => $name,
                'email' => $email,
                'status' => $status,
            ]);
            $user->assignRole('instructor');

            return $user;
        };

        return [
            'john' => $make('John Carter', 'john.carter@example.com', 'active'),
            'sarah' => $make('Sarah Kim', 'sarah.kim@example.com', 'active'),
            'michael' => $make('Michael Chen', 'michael.chen@example.com', 'active'),
            // Left pending so the admin approval queue has something to show.
            'emily' => $make('Emily Davis', 'emily.davis@example.com', 'pending'),
        ];
    }

    private function createStudents(): array
    {
        $names = ['Alice Johnson', 'Bob Martinez', 'Carol White', 'David Lee', 'Emma Brown'];
        $students = [];

        foreach ($names as $name) {
            $email = Str::of($name)->lower()->replace(' ', '.').'@example.com';
            $user = User::factory()->create([
                'name' => $name,
                'email' => (string) $email,
                'status' => 'active',
            ]);
            $user->assignRole('student');
            $students[Str::slug($name)] = $user;
        }

        return $students;
    }

    /**
     * @return array<string, Course>
     */
    private function createCourses(array $instructors, $categories): array
    {
        $courses = [];

        $courses['web-dev'] = $this->createCourse(
            instructor: $instructors['john'],
            category: $categories['Web Development'],
            title: 'Complete Web Development Bootcamp',
            description: "Go from zero to building real websites. This course covers HTML, CSS, and JavaScript fundamentals through hands-on lessons, with quizzes at the end of each module to check your understanding.",
            modules: [
                [
                    'title' => 'HTML & CSS Fundamentals',
                    'lessons' => [
                        [
                            'title' => 'What is HTML?',
                            'type' => 'text',
                            'body' => "HTML (HyperText Markup Language) is the standard markup language used to structure content on the web. Every web page you've ever visited is built from HTML elements - headings, paragraphs, links, images, and more - arranged in a tree of nested tags. In this lesson we'll cover the basic document structure every HTML page needs: the <!DOCTYPE>, <html>, <head>, and <body> elements, and why each one matters to the browser.",
                        ],
                        [
                            'title' => 'Building Your First Page',
                            'type' => 'video',
                            'video_url' => self::SAMPLE_VIDEO_URL,
                            'duration' => self::SAMPLE_VIDEO_DURATION,
                        ],
                        [
                            'title' => 'CSS Selectors and the Box Model',
                            'type' => 'text',
                            'body' => "CSS controls how HTML elements look on the page. Selectors let you target which elements a style applies to - by tag, class, ID, or relationship to other elements. Once you can select an element, the box model explains how its size is calculated: content, padding, border, and margin all stack up to determine how much space an element actually takes up on the page.",
                        ],
                    ],
                    'quiz' => [
                        'title' => 'HTML & CSS Basics',
                        'questions' => [
                            [
                                'text' => 'Which HTML tag is used to define the main content area of a page?',
                                'options' => ['<body>' => true, '<head>' => false],
                            ],
                            [
                                'text' => 'In the CSS box model, what surrounds the padding?',
                                'options' => ['The border' => true, 'The margin' => false],
                            ],
                            [
                                'text' => 'Which of these is a semantic HTML element (as opposed to a generic container)?',
                                'options' => ['<article>' => true, '<div>' => false],
                            ],
                        ],
                    ],
                ],
                [
                    'title' => 'JavaScript Essentials',
                    'lessons' => [
                        [
                            'title' => 'Variables, Types, and Operators',
                            'type' => 'text',
                            'body' => "JavaScript variables are declared with let or const and can hold values of different types: strings, numbers, booleans, arrays, and objects. Operators let you combine and compare these values - arithmetic operators for numbers, comparison operators for logic, and the increasingly important === for strict equality checks that avoid JavaScript's implicit type coercion surprises.",
                        ],
                        [
                            'title' => 'Functions and Control Flow',
                            'type' => 'text',
                            'body' => "Functions are reusable blocks of code that take inputs (parameters) and can return a value. Combined with control flow - if/else statements, for and while loops - functions let you express real program logic: repeat an action, make a decision, or break a big problem into small, named, testable pieces.",
                        ],
                        [
                            'title' => 'Working with the DOM',
                            'type' => 'video',
                            'video_url' => self::SAMPLE_VIDEO_URL,
                            'duration' => self::SAMPLE_VIDEO_DURATION,
                        ],
                    ],
                    'quiz' => [
                        'title' => 'JavaScript Fundamentals',
                        'questions' => [
                            [
                                'text' => 'Which keyword declares a variable that cannot be reassigned?',
                                'options' => ['const' => true, 'var' => false],
                            ],
                            [
                                'text' => 'What does the DOM represent?',
                                'options' => [
                                    'The structure of the page as objects the browser can manipulate' => true,
                                    'The server-side database' => false,
                                ],
                            ],
                            [
                                'text' => "What does a function's return statement do?",
                                'options' => [
                                    'Sends a value back to the code that called the function' => true,
                                    'Deletes the function after it runs' => false,
                                ],
                            ],
                        ],
                    ],
                ],
                [
                    'title' => 'Responsive Design & Version Control',
                    'lessons' => [
                        [
                            'title' => 'Flexbox and CSS Grid',
                            'type' => 'text',
                            'body' => "Flexbox and CSS Grid are the two modern layout systems in CSS. Flexbox excels at one-dimensional layouts - arranging items in a row or column with flexible sizing. Grid handles two-dimensional layouts - rows and columns together - making it ideal for full page structure. Most real interfaces use both: Grid for overall layout, Flexbox for aligning items within a section.",
                        ],
                        [
                            'title' => 'Mobile-First Responsive Design',
                            'type' => 'video',
                            'video_url' => self::SAMPLE_VIDEO_URL,
                            'duration' => self::SAMPLE_VIDEO_DURATION,
                        ],
                        [
                            'title' => 'Getting Started with Git',
                            'type' => 'text',
                            'body' => "Git tracks changes to your code over time, letting you experiment safely and collaborate without overwriting each other's work. The core workflow is: edit files, `git add` to stage changes, `git commit` to save a snapshot with a message, and `git push` to share that snapshot with a remote repository like GitHub.",
                        ],
                        [
                            'title' => 'Git Command Reference',
                            'type' => 'resource',
                            'resource_path' => self::SAMPLE_RESOURCE_PATH,
                        ],
                    ],
                    'quiz' => [
                        'title' => 'Responsive Design & Git Quiz',
                        'questions' => [
                            [
                                'text' => 'Which CSS layout system is best suited for two-dimensional (row and column) layouts?',
                                'options' => ['CSS Grid' => true, 'Flexbox' => false],
                            ],
                            [
                                'text' => 'Which Git command saves a snapshot of your staged changes?',
                                'options' => ['git commit' => true, 'git push' => false],
                            ],
                            [
                                'text' => 'In a mobile-first responsive design, where do you typically write the styles for larger screens?',
                                'options' => [
                                    'Inside a min-width media query that overrides the mobile-first base styles' => true,
                                    'In a separate stylesheet loaded only on desktop' => false,
                                ],
                            ],
                        ],
                    ],
                ],
                [
                    'title' => 'Backend Fundamentals with Node.js',
                    'lessons' => [
                        [
                            'title' => 'Introduction to Node.js and npm',
                            'type' => 'text',
                            'body' => "Node.js lets you run JavaScript outside the browser, commonly used to build backend servers. npm (Node Package Manager) ships with Node and manages your project's dependencies - external packages listed in package.json that your code relies on, installed with a single `npm install` command.",
                        ],
                        [
                            'title' => 'Building a Simple Express Server',
                            'type' => 'video',
                            'video_url' => self::SAMPLE_VIDEO_URL,
                            'duration' => self::SAMPLE_VIDEO_DURATION,
                        ],
                        [
                            'title' => 'Working with JSON APIs',
                            'type' => 'text',
                            'body' => "Most web APIs exchange data as JSON - a lightweight, human-readable format that maps naturally to JavaScript objects. A typical API endpoint receives an HTTP request, reads or writes data, and responds with a JSON payload that the frontend can parse and display.",
                        ],
                        [
                            'title' => 'Environment Variables and Configuration',
                            'type' => 'text',
                            'body' => "Hardcoding values like database passwords or API keys directly in your code is a security risk and makes it impossible to run the same code in different environments. Environment variables solve this: sensitive or environment-specific values live outside the codebase (often in a .env file) and are read into the app at runtime via process.env, keeping secrets out of version control and configuration flexible between development and production.",
                        ],
                    ],
                    'quiz' => [
                        'title' => 'Backend Basics Quiz',
                        'questions' => [
                            [
                                'text' => 'What does npm primarily manage?',
                                'options' => ['Project dependencies (packages)' => true, 'Database records' => false],
                            ],
                            [
                                'text' => 'What format do most web APIs use to exchange data?',
                                'options' => ['JSON' => true, 'CSV' => false],
                            ],
                            [
                                'text' => 'Why are environment variables preferred over hardcoding configuration values in your code?',
                                'options' => [
                                    'They keep secrets out of version control and let config vary by environment' => true,
                                    'They make the code run faster' => false,
                                ],
                            ],
                        ],
                    ],
                ],
            ],
        );

        $courses['data-science'] = $this->createCourse(
            instructor: $instructors['sarah'],
            category: $categories['Data Science'],
            title: 'Data Science with Python',
            description: "Learn the practical Python skills used every day in data science: core language basics, then real data manipulation with the Pandas library.",
            modules: [
                [
                    'title' => 'Python Basics',
                    'lessons' => [
                        [
                            'title' => 'Python Syntax and Variables',
                            'type' => 'text',
                            'body' => "Python is known for readable, indentation-based syntax. Variables don't need a declared type - Python figures it out from the value you assign. This lesson covers the core data types you'll use constantly: integers, floats, strings, and booleans, plus how Python's dynamic typing affects the way you write code compared to statically-typed languages.",
                        ],
                        [
                            'title' => 'Lists, Dictionaries, and Loops',
                            'type' => 'text',
                            'body' => "Lists and dictionaries are Python's two most-used data structures. A list is an ordered, indexable collection; a dictionary maps keys to values for fast lookups. Combined with for loops, they let you process collections of data - exactly the pattern you'll use constantly once we get to real datasets.",
                        ],
                        [
                            'title' => 'Writing Your First Functions',
                            'type' => 'text',
                            'body' => "A function packages a piece of logic under a name so you can reuse it without copying code. In Python you define one with def, list the inputs it needs as parameters, and use return to send a value back to whoever called it. Small, well-named functions are the building blocks you'll rely on constantly once your scripts grow past a few lines.",
                        ],
                        [
                            'title' => 'Walkthrough: Running Python in a REPL',
                            'type' => 'video',
                            'video_url' => self::SAMPLE_VIDEO_URL,
                            'duration' => self::SAMPLE_VIDEO_DURATION,
                        ],
                    ],
                    'quiz' => [
                        'title' => 'Python Basics',
                        'questions' => [
                            [
                                'text' => 'Which data structure maps keys to values?',
                                'options' => ['Dictionary' => true, 'List' => false],
                            ],
                            [
                                'text' => 'Does Python require you to declare a variable\'s type?',
                                'options' => ['No, types are inferred' => true, 'Yes, always' => false],
                            ],
                            [
                                'text' => 'In Python, which keyword is used to define a reusable function?',
                                'options' => ['def' => true, 'func' => false],
                            ],
                        ],
                    ],
                ],
                [
                    'title' => 'Data Analysis with Pandas',
                    'lessons' => [
                        [
                            'title' => 'Introduction to Pandas DataFrames',
                            'type' => 'text',
                            'body' => "A DataFrame is Pandas' core data structure - think of it as a spreadsheet you can manipulate with code. Rows and columns are labeled, so you can select data by name instead of position. This lesson covers creating a DataFrame, inspecting it with .head() and .info(), and selecting columns and rows.",
                        ],
                        [
                            'title' => 'Cleaning and Filtering Data',
                            'type' => 'video',
                            'video_url' => self::SAMPLE_VIDEO_URL,
                            'duration' => self::SAMPLE_VIDEO_DURATION,
                        ],
                        [
                            'title' => 'Selecting and Filtering Rows',
                            'type' => 'text',
                            'body' => "Once your data is in a DataFrame, you rarely want all of it at once. Boolean indexing lets you filter rows by a condition - like df[df['age'] > 30] - while .loc and .iloc let you select rows and columns by label or position. Together these are the core tools for narrowing a large dataset down to exactly what a given analysis needs.",
                        ],
                    ],
                    'quiz' => [
                        'title' => 'Pandas Fundamentals',
                        'questions' => [
                            [
                                'text' => 'What method shows the first few rows of a DataFrame?',
                                'options' => ['.head()' => true, '.top()' => false],
                            ],
                            [
                                'text' => 'What is a DataFrame most similar to?',
                                'options' => ['A labeled spreadsheet/table' => true, 'A single number' => false],
                            ],
                            [
                                'text' => "What does boolean indexing (e.g. df[df['age'] > 30]) do in Pandas?",
                                'options' => [
                                    'Filters the DataFrame down to rows matching a condition' => true,
                                    'Sorts the DataFrame by the given column' => false,
                                ],
                            ],
                        ],
                    ],
                ],
                [
                    'title' => 'Data Visualization with Matplotlib',
                    'lessons' => [
                        [
                            'title' => 'Plotting Basics with Matplotlib',
                            'type' => 'text',
                            'body' => "A chart often reveals a pattern in data that a table of numbers hides completely. Matplotlib's pyplot module covers the basics: line plots for trends over time, bar charts for comparing categories, and scatter plots for spotting relationships between two variables. This lesson builds each from a Pandas DataFrame column.",
                        ],
                        [
                            'title' => 'Customizing Charts for Clarity',
                            'type' => 'video',
                            'video_url' => self::SAMPLE_VIDEO_URL,
                            'duration' => self::SAMPLE_VIDEO_DURATION,
                        ],
                        [
                            'title' => 'Saving and Exporting Your Charts',
                            'type' => 'text',
                            'body' => "A chart that only lives in a notebook cell isn't very useful outside that session. Matplotlib's savefig() function exports the current figure to a file - PNG for quick sharing, SVG for a scalable version you can drop into a report, or PDF for print. Setting a higher dpi before saving keeps small text legible once the image is resized.",
                        ],
                    ],
                    'quiz' => [
                        'title' => 'Data Visualization Quiz',
                        'questions' => [
                            [
                                'text' => 'Which chart type is best for comparing values across categories?',
                                'options' => ['A bar chart' => true, 'A scatter plot' => false],
                            ],
                            [
                                'text' => 'Which Matplotlib module provides the core plotting functions used in this course?',
                                'options' => ['pyplot' => true, 'numpy' => false],
                            ],
                            [
                                'text' => 'Which Matplotlib function saves the current chart to an image file?',
                                'options' => ['savefig()' => true, 'exportplot()' => false],
                            ],
                        ],
                    ],
                ],
                [
                    'title' => 'Intro to Machine Learning',
                    'lessons' => [
                        [
                            'title' => 'What is Machine Learning?',
                            'type' => 'text',
                            'body' => "Machine learning is the practice of fitting a model to data so it can make predictions on new, unseen examples, rather than following rules a programmer wrote by hand. This lesson covers the difference between supervised learning (learning from labeled examples) and unsupervised learning (finding structure in unlabeled data), and where each applies.",
                        ],
                        [
                            'title' => 'Training Your First Model with Scikit-learn',
                            'type' => 'text',
                            'body' => "Scikit-learn standardizes the machine learning workflow into a few predictable steps: split your data into training and test sets, fit a model on the training set, and use it to predict on the test set. This lesson walks through that exact workflow using a simple linear regression model.",
                        ],
                        [
                            'title' => 'Evaluating Model Performance',
                            'type' => 'video',
                            'video_url' => self::SAMPLE_VIDEO_URL,
                            'duration' => self::SAMPLE_VIDEO_DURATION,
                        ],
                        [
                            'title' => 'Overfitting and Underfitting',
                            'type' => 'text',
                            'body' => "A model that overfits has essentially memorized the training data, including its noise, so it performs great on data it has already seen but poorly on new data. A model that underfits hasn't captured enough of the underlying pattern to perform well anywhere. The goal is a model that generalizes: accurate on data it has never seen, which is exactly what a held-out test set is used to measure.",
                        ],
                    ],
                    'quiz' => [
                        'title' => 'Machine Learning Basics Quiz',
                        'questions' => [
                            [
                                'text' => 'Learning from data that already has known correct answers (labels) is called what?',
                                'options' => ['Supervised learning' => true, 'Unsupervised learning' => false],
                            ],
                            [
                                'text' => 'Why do you evaluate a model on a separate test set instead of the data it was trained on?',
                                'options' => ['To check how well it generalizes to new, unseen data' => true, 'It is not necessary to do this' => false],
                            ],
                            [
                                'text' => 'A model that performs very well on training data but poorly on new, unseen data is most likely doing what?',
                                'options' => ['Overfitting' => true, 'Underfitting' => false],
                            ],
                        ],
                    ],
                ],
            ],
        );

        $courses['design'] = $this->createCourse(
            instructor: $instructors['michael'],
            category: $categories['Design'],
            title: 'UI/UX Design Principles',
            description: "Learn how to design interfaces people actually enjoy using - from color and typography fundamentals through prototyping and usability testing.",
            modules: [
                [
                    'title' => 'Design Fundamentals',
                    'lessons' => [
                        [
                            'title' => 'Color Theory and Typography',
                            'type' => 'text',
                            'body' => "Color and typography set the tone of an interface before a user reads a single word. This lesson covers the basics of a color palette (primary, secondary, accent), contrast ratios for accessibility, and how to pair fonts for readability without visual clutter.",
                        ],
                        [
                            'title' => 'Layout and Visual Hierarchy',
                            'type' => 'text',
                            'body' => "Visual hierarchy is how you guide a user's eye to what matters most, using size, weight, spacing, and position. This lesson walks through grid-based layout, whitespace as a design tool, and how to structure a page so its most important action is the one users notice first.",
                        ],
                        [
                            'title' => 'Spacing and Whitespace',
                            'type' => 'text',
                            'body' => "Consistent spacing does more to make an interface feel organized than almost any other single decision. Working from a spacing scale - a fixed set of values like 4, 8, 16, 24, 32px instead of arbitrary numbers - keeps every screen visually consistent and makes it obvious when something has been placed off-grid by mistake.",
                        ],
                        [
                            'title' => 'A Walkthrough of Color Palette Tools',
                            'type' => 'video',
                            'video_url' => self::SAMPLE_VIDEO_URL,
                            'duration' => self::SAMPLE_VIDEO_DURATION,
                        ],
                    ],
                    'quiz' => [
                        'title' => 'Design Basics',
                        'questions' => [
                            [
                                'text' => 'What does visual hierarchy help a user do?',
                                'options' => ['Notice the most important content first' => true, 'Load the page faster' => false],
                            ],
                            [
                                'text' => 'Why does color contrast matter in UI design?',
                                'options' => ['It affects readability and accessibility' => true, 'It only matters for print design' => false],
                            ],
                            [
                                'text' => 'Why use a fixed spacing scale (like 4, 8, 16, 24px) instead of arbitrary pixel values?',
                                'options' => [
                                    'It keeps spacing consistent across the whole interface' => true,
                                    'It makes the file size smaller' => false,
                                ],
                            ],
                        ],
                    ],
                ],
                [
                    'title' => 'Prototyping and User Testing',
                    'lessons' => [
                        [
                            'title' => 'Wireframing with Figma',
                            'type' => 'video',
                            'video_url' => self::SAMPLE_VIDEO_URL,
                            'duration' => self::SAMPLE_VIDEO_DURATION,
                        ],
                        [
                            'title' => 'Conducting Usability Tests',
                            'type' => 'text',
                            'body' => "A usability test puts your design in front of real users and watches where they struggle. This lesson covers writing simple test tasks, observing without leading the participant, and turning what you learn into concrete design changes rather than just a list of complaints.",
                        ],
                        [
                            'title' => 'Writing a Usability Test Script',
                            'type' => 'text',
                            'body' => "A good usability test script gives every participant the same realistic tasks - 'find and book a flight for two people', not 'click around the booking flow' - so their struggles reveal real problems instead of confusion caused by an unclear instruction. Write tasks around a goal the user wants to accomplish, not the specific buttons you expect them to press.",
                        ],
                    ],
                    'quiz' => [
                        'title' => 'Prototyping Quiz',
                        'questions' => [
                            [
                                'text' => 'What is the main purpose of a wireframe?',
                                'options' => ['To rough out layout and structure before visual design' => true, 'To finalize brand colors' => false],
                            ],
                            [
                                'text' => 'During a usability test, should you lead the participant toward the right answer?',
                                'options' => ['No, let them work through it naturally' => true, 'Yes, to save time' => false],
                            ],
                            [
                                'text' => 'A good usability test task should be written around what?',
                                'options' => [
                                    'A realistic goal the user wants to accomplish' => true,
                                    'The exact buttons you expect them to click' => false,
                                ],
                            ],
                        ],
                    ],
                ],
                [
                    'title' => 'Design Systems & Components',
                    'lessons' => [
                        [
                            'title' => 'Building a Design System',
                            'type' => 'text',
                            'body' => "A design system is a shared library of reusable components, styles, and rules that keeps a product visually and functionally consistent as it grows. This lesson covers the core pieces of a starter design system: a color and type scale, spacing tokens, and a small set of base components like buttons and inputs.",
                        ],
                        [
                            'title' => 'Reusable Components in Figma',
                            'type' => 'video',
                            'video_url' => self::SAMPLE_VIDEO_URL,
                            'duration' => self::SAMPLE_VIDEO_DURATION,
                        ],
                        [
                            'title' => 'Naming and Organizing Components',
                            'type' => 'text',
                            'body' => "A design system falls apart quickly without a consistent naming convention - a component library where some buttons are called 'btn-primary' and others 'Primary Button' becomes impossible to search or reuse reliably. Grouping components by type (buttons, inputs, cards) and naming them consistently makes the system something the whole team can actually navigate, not just its original author.",
                        ],
                    ],
                    'quiz' => [
                        'title' => 'Design Systems Quiz',
                        'questions' => [
                            [
                                'text' => 'What is the main benefit of a design system as a product grows?',
                                'options' => ['Visual and functional consistency across screens' => true, 'Faster page load times' => false],
                            ],
                            [
                                'text' => 'In Figma, what lets you update one component and have every instance of it update too?',
                                'options' => ['Components/instances' => true, 'Layers panel' => false],
                            ],
                            [
                                'text' => 'Why does a design system need a consistent naming convention for its components?',
                                'options' => [
                                    'So the whole team can find and reuse components reliably' => true,
                                    'So the file loads faster' => false,
                                ],
                            ],
                        ],
                    ],
                ],
                [
                    'title' => 'Accessibility in Design',
                    'lessons' => [
                        [
                            'title' => 'Designing for Accessibility',
                            'type' => 'text',
                            'body' => "Accessible design means people using screen readers, keyboard-only navigation, or who simply have low vision can still use your product. This lesson covers the basics: sufficient color contrast, a logical focus order, and never relying on color alone to convey meaning (like marking an error red with no other indicator).",
                        ],
                        [
                            'title' => 'Common Accessibility Pitfalls',
                            'type' => 'text',
                            'body' => "Most accessibility problems come from a handful of repeated mistakes: placeholder text used as the only label, low-contrast gray-on-white text, icon-only buttons with no accessible name, and custom components that don't respond to a keyboard the way a native HTML element would. This lesson walks through each with a real before/after fix.",
                        ],
                        [
                            'title' => 'Keyboard Navigation and Focus States',
                            'type' => 'text',
                            'body' => "Not every user can operate a pointer - screen reader users, people with motor impairments, and power users alike often navigate entirely by keyboard. Every interactive element needs a visible focus state and a logical tab order, so someone tabbing through the page can always see where they are and reach every control without ever touching a mouse.",
                        ],
                        [
                            'title' => 'Testing a Page with a Screen Reader',
                            'type' => 'video',
                            'video_url' => self::SAMPLE_VIDEO_URL,
                            'duration' => self::SAMPLE_VIDEO_DURATION,
                        ],
                    ],
                    'quiz' => [
                        'title' => 'Accessibility Quiz',
                        'questions' => [
                            [
                                'text' => 'Why is it a problem to indicate an error using color alone?',
                                'options' => ['Users who can\'t distinguish that color miss the signal entirely' => true, 'It looks unprofessional' => false],
                            ],
                            [
                                'text' => 'What is wrong with using placeholder text as a form field\'s only label?',
                                'options' => ['It disappears once the user starts typing, losing the field\'s purpose' => true, 'Nothing, it works fine' => false],
                            ],
                            [
                                'text' => 'Why does every interactive element need a visible focus state?',
                                'options' => [
                                    'So keyboard-only users can see where they are on the page' => true,
                                    'So the page looks more colorful' => false,
                                ],
                            ],
                        ],
                    ],
                ],
            ],
        );

        $courses['marketing'] = $this->createCourse(
            instructor: $instructors['sarah'],
            category: $categories['Marketing'],
            title: 'Digital Marketing Fundamentals',
            description: "A practical introduction to marketing your product online: understanding your audience and building a content strategy that actually reaches them.",
            modules: [
                [
                    'title' => 'Marketing Foundations',
                    'lessons' => [
                        [
                            'title' => 'Understanding Your Audience',
                            'type' => 'text',
                            'body' => "Effective marketing starts with knowing exactly who you're talking to. This lesson covers building a simple audience persona - demographics, goals, and pain points - and using it to guide every other marketing decision you make, from channel choice to messaging.",
                        ],
                        [
                            'title' => 'Content Marketing Strategy',
                            'type' => 'text',
                            'body' => "Content marketing means earning attention with genuinely useful material instead of buying it with ads. This lesson covers picking content formats that match your audience's habits, planning a realistic publishing cadence, and measuring what's actually working.",
                        ],
                        [
                            'title' => 'Choosing the Right Marketing Channels',
                            'type' => 'text',
                            'body' => "Not every channel fits every audience - a B2B software company chasing TikTok trends is probably wasting effort that would work far better on LinkedIn or email. This lesson covers matching a channel to where your specific audience already spends attention, rather than chasing whatever platform is trending this month.",
                        ],
                        [
                            'title' => 'Case Study: A Small Business Marketing Plan',
                            'type' => 'video',
                            'video_url' => self::SAMPLE_VIDEO_URL,
                            'duration' => self::SAMPLE_VIDEO_DURATION,
                        ],
                    ],
                    'quiz' => [
                        'title' => 'Marketing Foundations Quiz',
                        'questions' => [
                            [
                                'text' => 'What should guide most of your marketing decisions, from channel choice to messaging?',
                                'options' => ['A clear picture of your target audience' => true, 'Whatever channel is cheapest' => false],
                            ],
                            [
                                'text' => 'How does content marketing typically earn attention?',
                                'options' => ['By providing genuinely useful material' => true, 'By buying ad placements exclusively' => false],
                            ],
                            [
                                'text' => 'When choosing marketing channels, what should guide the decision?',
                                'options' => [
                                    'Where your specific target audience already spends their attention' => true,
                                    'Whichever platform is trending this month' => false,
                                ],
                            ],
                        ],
                    ],
                ],
                [
                    'title' => 'SEO & Paid Advertising',
                    'lessons' => [
                        [
                            'title' => 'SEO Fundamentals',
                            'type' => 'text',
                            'body' => "Search engine optimization is about making it easy for both search engines and people to understand what a page is about and why it deserves to rank. This lesson covers keyword research basics, on-page fundamentals like title tags and headings, and why backlinks from other sites still matter.",
                        ],
                        [
                            'title' => 'Intro to Paid Search Ads',
                            'type' => 'video',
                            'video_url' => self::SAMPLE_VIDEO_URL,
                            'duration' => self::SAMPLE_VIDEO_DURATION,
                        ],
                        [
                            'title' => 'Writing Titles and Meta Descriptions That Get Clicks',
                            'type' => 'text',
                            'body' => "A page's title tag and meta description are what a searcher actually sees on the results page, before they ever click through - so treat them as ad copy, not just labels. A clear, specific title beats a clever one, and a meta description that promises exactly what the page delivers earns more clicks than one stuffed with keywords.",
                        ],
                    ],
                    'quiz' => [
                        'title' => 'SEO & Paid Ads Quiz',
                        'questions' => [
                            [
                                'text' => 'What is on-page SEO primarily concerned with?',
                                'options' => ['Optimizing elements on your own page, like titles and headings' => true, 'Buying links from other websites' => false],
                            ],
                            [
                                'text' => 'In paid search advertising, what typically determines when your ad appears?',
                                'options' => ['Bidding on keywords relevant to your product' => true, 'The age of your website' => false],
                            ],
                            [
                                'text' => "What should a page's title tag and meta description be treated as?",
                                'options' => [
                                    'Ad copy that convinces a searcher to click through' => true,
                                    'Metadata that has no effect on click behavior' => false,
                                ],
                            ],
                        ],
                    ],
                ],
                [
                    'title' => 'Email Marketing & Analytics',
                    'lessons' => [
                        [
                            'title' => 'Building an Email Funnel',
                            'type' => 'text',
                            'body' => "An email funnel nurtures a new subscriber from first sign-up toward becoming a customer, one email at a time. This lesson covers structuring a simple welcome sequence, writing subject lines that get opened, and spacing sends so you stay useful instead of annoying.",
                        ],
                        [
                            'title' => 'Measuring Campaign Performance',
                            'type' => 'text',
                            'body' => "A campaign without metrics is just a guess. This lesson covers the handful of numbers that actually matter - open rate, click-through rate, and conversion rate - and how to read them together rather than in isolation (a high open rate with no clicks usually means a good subject line but a weak offer).",
                        ],
                        [
                            'title' => 'A/B Testing Your Campaigns',
                            'type' => 'text',
                            'body' => "A/B testing splits your audience into groups that each see a different version of an email - a different subject line, send time, or call to action - so you can measure which one performs better with real data instead of guessing. The key is changing only one variable at a time; test too many things at once and you won't know which change actually caused the difference in results.",
                        ],
                        [
                            'title' => 'Walkthrough: Reading a Campaign Analytics Dashboard',
                            'type' => 'video',
                            'video_url' => self::SAMPLE_VIDEO_URL,
                            'duration' => self::SAMPLE_VIDEO_DURATION,
                        ],
                    ],
                    'quiz' => [
                        'title' => 'Email & Analytics Quiz',
                        'questions' => [
                            [
                                'text' => 'A high open rate but very few clicks usually points to what?',
                                'options' => ['A strong subject line but a weak email offer' => true, 'A technical delivery problem' => false],
                            ],
                            [
                                'text' => 'What is the purpose of a welcome email sequence?',
                                'options' => ['To nurture a new subscriber toward becoming a customer' => true, 'To confirm a password reset' => false],
                            ],
                            [
                                'text' => 'When A/B testing an email campaign, why should you change only one variable at a time?',
                                'options' => [
                                    'So you can tell which specific change caused the difference in results' => true,
                                    'So the test finishes faster' => false,
                                ],
                            ],
                        ],
                    ],
                ],
            ],
        );

        $courses['business'] = $this->createCourse(
            instructor: $instructors['michael'],
            category: $categories['Business'],
            title: 'Freelancing & Business Skills',
            description: "Practical guidance for going independent: pricing your work, finding clients, and running a small freelance business.",
            modules: [
                [
                    'title' => 'Getting Started as a Freelancer',
                    'lessons' => [
                        [
                            'title' => 'Setting Your Rates',
                            'type' => 'text',
                            'body' => "Pricing is one of the hardest parts of freelancing. This lesson walks through the difference between hourly and project-based pricing, how to estimate a project's real scope before quoting it, and why underpricing your work early on tends to cause problems later.",
                        ],
                        [
                            'title' => 'Finding Clients',
                            'type' => 'text',
                            'body' => "Most freelance work comes from relationships, not cold outreach. This lesson covers building a portfolio that shows real results, asking happy clients for referrals, and where to look for your first few projects when you're just starting out.",
                        ],
                        [
                            'title' => 'Writing Proposals That Win Work',
                            'type' => 'text',
                            'body' => "A winning proposal isn't the longest or most detailed one - it's the one that shows you clearly understood the client's actual problem before you start talking about yourself. Lead with their goal, outline your specific approach to it, and keep pricing and timeline simple and upfront rather than buried at the end.",
                        ],
                        [
                            'title' => 'A Walkthrough of a Real Freelance Proposal',
                            'type' => 'video',
                            'video_url' => self::SAMPLE_VIDEO_URL,
                            'duration' => self::SAMPLE_VIDEO_DURATION,
                        ],
                    ],
                    'quiz' => [
                        'title' => 'Freelancing Basics',
                        'questions' => [
                            [
                                'text' => 'What is a common risk of underpricing your work early on?',
                                'options' => ['It can be hard to raise rates later and attracts price-focused clients' => true, 'It has no downside' => false],
                            ],
                            [
                                'text' => 'Where does most freelance work typically come from?',
                                'options' => ['Referrals and existing relationships' => true, 'Cold email exclusively' => false],
                            ],
                            [
                                'text' => 'What should a freelance proposal lead with?',
                                'options' => [
                                    "A clear understanding of the client's actual problem" => true,
                                    'A long list of your past qualifications' => false,
                                ],
                            ],
                        ],
                    ],
                ],
                [
                    'title' => 'Running Your Business',
                    'lessons' => [
                        [
                            'title' => 'Contracts and Scope Creep',
                            'type' => 'text',
                            'body' => "A written contract protects both you and your client by defining exactly what's included in a project - and just as importantly, what isn't. This lesson covers the essential clauses every freelance contract needs, and how a clear scope section is your main defense against scope creep, where a project quietly grows beyond what was originally quoted.",
                        ],
                        [
                            'title' => 'Invoicing and Getting Paid',
                            'type' => 'video',
                            'video_url' => self::SAMPLE_VIDEO_URL,
                            'duration' => self::SAMPLE_VIDEO_DURATION,
                        ],
                        [
                            'title' => 'Separating Business and Personal Finances',
                            'type' => 'text',
                            'body' => "Mixing personal and business spending in one bank account makes it nearly impossible to know if your freelancing is actually profitable, and turns tax season into a nightmare of sorting through months of transactions. A dedicated business account, even a free one, keeps the two cleanly separated from day one.",
                        ],
                    ],
                    'quiz' => [
                        'title' => 'Running Your Business Quiz',
                        'questions' => [
                            [
                                'text' => 'What is "scope creep"?',
                                'options' => ['A project quietly growing beyond what was originally agreed and quoted' => true, 'A type of invoice template' => false],
                            ],
                            [
                                'text' => 'What is the main purpose of a written contract\'s scope section?',
                                'options' => ['To clearly define what is and isn\'t included in the project' => true, 'To set the font used in deliverables' => false],
                            ],
                            [
                                'text' => 'Why should a freelancer keep a separate bank account for business income and expenses?',
                                'options' => [
                                    'It makes it possible to track profitability and simplifies taxes' => true,
                                    'It is legally required in every country' => false,
                                ],
                            ],
                        ],
                    ],
                ],
                [
                    'title' => 'Scaling Up',
                    'lessons' => [
                        [
                            'title' => 'When to Raise Your Rates',
                            'type' => 'text',
                            'body' => "If you're consistently booked out weeks in advance, that's a clear market signal that your rates are too low, not that you need to work more hours. This lesson covers reading demand as a pricing signal, how to raise rates with existing clients without losing them, and setting a higher rate for new clients going forward.",
                        ],
                        [
                            'title' => 'Building Recurring Revenue',
                            'type' => 'text',
                            'body' => "One-off projects mean starting the sales process from zero every month. Recurring revenue - retainers, maintenance packages, or ongoing consulting - smooths out the feast-or-famine cycle freelancers are known for. This lesson covers structuring a simple retainer offer your existing clients will actually say yes to.",
                        ],
                        [
                            'title' => 'Hiring Your First Subcontractor',
                            'type' => 'text',
                            'body' => "Turning down work because you're at capacity is a signal you can delegate instead of decline. Bringing on a subcontractor means clearly scoping the piece of work you're handing off, agreeing on pay and deadlines in writing, and reviewing their work before it reaches the client - you're still the one accountable for the final result.",
                        ],
                        [
                            'title' => 'Case Study: Doubling Rates Without Losing Clients',
                            'type' => 'video',
                            'video_url' => self::SAMPLE_VIDEO_URL,
                            'duration' => self::SAMPLE_VIDEO_DURATION,
                        ],
                    ],
                    'quiz' => [
                        'title' => 'Scaling Up Quiz',
                        'questions' => [
                            [
                                'text' => 'Being booked out weeks in advance is usually a signal to do what?',
                                'options' => ['Raise your rates' => true, 'Work more hours to catch up' => false],
                            ],
                            [
                                'text' => 'What problem does recurring revenue (like a retainer) help solve?',
                                'options' => ['The feast-or-famine cycle of finding new one-off projects every month' => true, 'Client communication' => false],
                            ],
                            [
                                'text' => 'When you bring on a subcontractor, who remains accountable for the final result delivered to the client?',
                                'options' => [
                                    'You, the freelancer who hired them' => true,
                                    'The subcontractor alone' => false,
                                ],
                            ],
                        ],
                    ],
                ],
            ],
        );

        // A draft course, owned by John, to demonstrate draft-course visibility
        // rules (visible only to its owner and admins, not in the catalog).
        $courses['laravel-advanced'] = $this->createCourse(
            instructor: $instructors['john'],
            category: $categories['Web Development'],
            title: 'Advanced Laravel Development',
            description: "A work-in-progress course on advanced Eloquent patterns, still being drafted.",
            modules: [
                [
                    'title' => 'Advanced Eloquent',
                    'lessons' => [
                        [
                            'title' => 'Query Scopes and Relationships',
                            'type' => 'text',
                            'body' => "Local query scopes let you encapsulate common query constraints as reusable, chainable methods on a model. Combined with eager loading of relationships, they keep your controllers clean and your queries efficient - avoiding both duplicated `where()` clauses and N+1 query problems.",
                        ],
                        [
                            'title' => 'Custom Casts and Attribute Accessors',
                            'type' => 'text',
                            'body' => "Eloquent attribute casting converts a raw database value into a richer PHP type automatically - a JSON column into an array, a timestamp into a Carbon instance. When the built-in casts aren't enough, a custom cast class lets you define exactly how a value is transformed going in and out of the database, keeping that conversion logic in one reusable place instead of scattered across the model.",
                        ],
                        [
                            'title' => 'Live Coding: Building a Custom Cast',
                            'type' => 'video',
                            'video_url' => self::SAMPLE_VIDEO_URL,
                            'duration' => self::SAMPLE_VIDEO_DURATION,
                        ],
                    ],
                    'quiz' => [
                        'title' => 'Advanced Eloquent Quiz',
                        'questions' => [
                            [
                                'text' => 'What does Eloquent attribute casting do?',
                                'options' => [
                                    'Automatically converts a raw database value into a richer PHP type' => true,
                                    'Encrypts the entire database table' => false,
                                ],
                            ],
                            [
                                'text' => 'When should you write a custom cast class instead of using a built-in one?',
                                'options' => [
                                    "When the built-in casts don't cover the transformation you need" => true,
                                    'Every single time you define a model attribute' => false,
                                ],
                            ],
                        ],
                    ],
                ],
            ],
            status: 'draft',
        );

        return $courses;
    }

    private function createCourse(
        User $instructor,
        Category $category,
        string $title,
        string $description,
        array $modules,
        string $status = 'published',
    ): Course {
        $course = Course::create([
            'instructor_id' => $instructor->id,
            'category_id' => $category->id,
            'title' => $title,
            'slug' => Str::slug($title),
            'description' => $description,
            'status' => $status,
        ]);

        foreach ($modules as $moduleIndex => $moduleData) {
            $module = $course->modules()->create([
                'title' => $moduleData['title'],
                'order' => $moduleIndex + 1,
            ]);

            foreach ($moduleData['lessons'] as $lessonIndex => $lessonData) {
                $module->lessons()->create([
                    'title' => $lessonData['title'],
                    'content_type' => $lessonData['type'],
                    'content_body' => $lessonData['body'] ?? null,
                    'video_url' => $lessonData['video_url'] ?? null,
                    'video_duration_seconds' => $lessonData['duration'] ?? null,
                    'resource_path' => $lessonData['resource_path'] ?? null,
                    'order' => $lessonIndex + 1,
                ]);
            }

            if (isset($moduleData['quiz'])) {
                $quiz = $module->quiz()->create([
                    'title' => $moduleData['quiz']['title'],
                    'pass_score_percent' => 70,
                ]);

                foreach ($moduleData['quiz']['questions'] as $questionIndex => $questionData) {
                    $question = $quiz->questions()->create([
                        'question_text' => $questionData['text'],
                        'order' => $questionIndex + 1,
                    ]);

                    foreach ($questionData['options'] as $optionText => $isCorrect) {
                        $question->options()->create([
                            'option_text' => $optionText,
                            'is_correct' => $isCorrect,
                        ]);
                    }
                }
            }
        }

        return $course;
    }

    /**
     * @param  array<string, User>  $students
     * @param  array<string, Course>  $courses
     */
    private function createEnrollments(array $students, array $courses): void
    {
        // Alice: well into the web dev course (module 1 done, quiz passed),
        // and just started data science.
        $this->enroll($students['alice-johnson'], $courses['web-dev']);
        $this->completeLesson($students['alice-johnson'], $courses['web-dev'], moduleIndex: 0, lessonIndex: 0);
        $this->completeLesson($students['alice-johnson'], $courses['web-dev'], moduleIndex: 0, lessonIndex: 1);
        $this->completeLesson($students['alice-johnson'], $courses['web-dev'], moduleIndex: 0, lessonIndex: 2);
        $this->passQuiz($students['alice-johnson'], $courses['web-dev'], moduleIndex: 0);

        $this->enroll($students['alice-johnson'], $courses['data-science']);

        // Bob: finished data science entirely (all lessons + all four quizzes passed).
        $this->enroll($students['bob-martinez'], $courses['data-science']);
        $this->completeLesson($students['bob-martinez'], $courses['data-science'], moduleIndex: 0, lessonIndex: 0);
        $this->completeLesson($students['bob-martinez'], $courses['data-science'], moduleIndex: 0, lessonIndex: 1);
        $this->completeLesson($students['bob-martinez'], $courses['data-science'], moduleIndex: 0, lessonIndex: 2);
        $this->completeLesson($students['bob-martinez'], $courses['data-science'], moduleIndex: 0, lessonIndex: 3);
        $this->passQuiz($students['bob-martinez'], $courses['data-science'], moduleIndex: 0);
        $this->completeLesson($students['bob-martinez'], $courses['data-science'], moduleIndex: 1, lessonIndex: 0);
        $this->completeLesson($students['bob-martinez'], $courses['data-science'], moduleIndex: 1, lessonIndex: 1);
        $this->completeLesson($students['bob-martinez'], $courses['data-science'], moduleIndex: 1, lessonIndex: 2);
        $this->passQuiz($students['bob-martinez'], $courses['data-science'], moduleIndex: 1);
        $this->completeLesson($students['bob-martinez'], $courses['data-science'], moduleIndex: 2, lessonIndex: 0);
        $this->completeLesson($students['bob-martinez'], $courses['data-science'], moduleIndex: 2, lessonIndex: 1);
        $this->completeLesson($students['bob-martinez'], $courses['data-science'], moduleIndex: 2, lessonIndex: 2);
        $this->passQuiz($students['bob-martinez'], $courses['data-science'], moduleIndex: 2);
        $this->completeLesson($students['bob-martinez'], $courses['data-science'], moduleIndex: 3, lessonIndex: 0);
        $this->completeLesson($students['bob-martinez'], $courses['data-science'], moduleIndex: 3, lessonIndex: 1);
        $this->completeLesson($students['bob-martinez'], $courses['data-science'], moduleIndex: 3, lessonIndex: 2);
        $this->completeLesson($students['bob-martinez'], $courses['data-science'], moduleIndex: 3, lessonIndex: 3);
        $this->passQuiz($students['bob-martinez'], $courses['data-science'], moduleIndex: 3);
        $this->markCourseCompleted($students['bob-martinez'], $courses['data-science']);

        // Carol: just getting started on design.
        $this->enroll($students['carol-white'], $courses['design']);
        $this->completeLesson($students['carol-white'], $courses['design'], moduleIndex: 0, lessonIndex: 0);

        // David: enrolled in web dev, hasn't started yet. Also partway
        // through the freelancing course.
        $this->enroll($students['david-lee'], $courses['web-dev']);
        $this->enroll($students['david-lee'], $courses['business']);
        $this->completeLesson($students['david-lee'], $courses['business'], moduleIndex: 0, lessonIndex: 0);

        // Alice also finished the marketing course entirely, for variety on her dashboard.
        $this->enroll($students['alice-johnson'], $courses['marketing']);
        $this->completeLesson($students['alice-johnson'], $courses['marketing'], moduleIndex: 0, lessonIndex: 0);
        $this->completeLesson($students['alice-johnson'], $courses['marketing'], moduleIndex: 0, lessonIndex: 1);
        $this->completeLesson($students['alice-johnson'], $courses['marketing'], moduleIndex: 0, lessonIndex: 2);
        $this->completeLesson($students['alice-johnson'], $courses['marketing'], moduleIndex: 0, lessonIndex: 3);
        $this->passQuiz($students['alice-johnson'], $courses['marketing'], moduleIndex: 0);
        $this->completeLesson($students['alice-johnson'], $courses['marketing'], moduleIndex: 1, lessonIndex: 0);
        $this->completeLesson($students['alice-johnson'], $courses['marketing'], moduleIndex: 1, lessonIndex: 1);
        $this->completeLesson($students['alice-johnson'], $courses['marketing'], moduleIndex: 1, lessonIndex: 2);
        $this->passQuiz($students['alice-johnson'], $courses['marketing'], moduleIndex: 1);
        $this->completeLesson($students['alice-johnson'], $courses['marketing'], moduleIndex: 2, lessonIndex: 0);
        $this->completeLesson($students['alice-johnson'], $courses['marketing'], moduleIndex: 2, lessonIndex: 1);
        $this->completeLesson($students['alice-johnson'], $courses['marketing'], moduleIndex: 2, lessonIndex: 2);
        $this->completeLesson($students['alice-johnson'], $courses['marketing'], moduleIndex: 2, lessonIndex: 3);
        $this->passQuiz($students['alice-johnson'], $courses['marketing'], moduleIndex: 2);
        $this->markCourseCompleted($students['alice-johnson'], $courses['marketing']);

        // Emma: registered but not enrolled in anything yet (empty-state demo).
    }

    private function enroll(User $student, Course $course): void
    {
        $course->enrollments()->firstOrCreate(
            ['student_id' => $student->id],
            ['status' => 'active', 'enrolled_at' => now()->subDays(random_int(1, 20))],
        );
    }

    /**
     * The completeLesson()/passQuiz() helpers only write progress rows -
     * unlike the real ProgressController flow, they don't flip the
     * enrollment to 'completed'. Call this after seeding 100% of a
     * student's lessons for a course so the certificate feature (which
     * checks enrollment status, not raw progress) is actually reachable
     * for that demo account.
     */
    private function markCourseCompleted(User $student, Course $course): void
    {
        $course->enrollments()
            ->where('student_id', $student->id)
            ->update([
                'status' => 'completed',
                'completed_at' => now()->subDays(random_int(1, 5)),
            ]);
    }

    private function completeLesson(User $student, Course $course, int $moduleIndex, int $lessonIndex): void
    {
        $module = $course->modules()->orderBy('order')->get()[$moduleIndex];
        $lesson = $module->lessons()->orderBy('order')->get()[$lessonIndex];

        $lesson->progress()->create([
            'student_id' => $student->id,
            'watched_seconds' => $lesson->content_type === 'video' ? $lesson->video_duration_seconds : 0,
            'video_duration_seconds' => $lesson->video_duration_seconds,
            'progress_percentage' => 100,
            'is_completed' => true,
            'last_watched_at' => now()->subDays(random_int(1, 10)),
        ]);
    }

    private function passQuiz(User $student, Course $course, int $moduleIndex): void
    {
        $module = $course->modules()->orderBy('order')->get()[$moduleIndex];
        $quiz = $module->quiz;

        if (! $quiz) {
            return;
        }

        $attempt = $quiz->attempts()->create([
            'student_id' => $student->id,
            'score_percent' => 100,
            'passed' => true,
            'submitted_at' => now()->subDays(random_int(1, 10)),
        ]);

        foreach ($quiz->questions()->with('options')->get() as $question) {
            $correctOption = $question->options->firstWhere('is_correct', true);

            $attempt->answers()->create([
                'question_id' => $question->id,
                'selected_option_id' => $correctOption->id,
            ]);
        }
    }
}
