Frontend Dev

-   Finish basic web page navigation UI.
-   [TODO] CSS detail layout
-   [TODO] JobDetailsPage

1024

This Pull Request integrates all frontend features developed in Sprint 1.

-   Associated Ticket(s): [W16ACAKE-5/25/7/9/10/34/38/4/6/12/24/35/37]
-   Design Reference(s): [[Link to Figma/Mockups](https://www.figma.com/design/CTy550O2fqQBpuTghxhGTX/P4-Cake-Prototype?node-id=0-1&p=f&t=NPzYAEuXfkwDDIzy-0)].

**Home Page Functionality**

-   File Upload Section
    -   Supports parsing of the `final_snapshot.txt` file format only.
    -   Implements robust error handling for file format errors and duplicate uploads.
    -   Requires user input for `project_name` before submission.
    -   Displays a loading screen during file parsing.
    -   Navigates smoothly to the JobDetailsPage upon successful parsing.
-   Recent Jobs List Section
    -   Displays a maximum of 10 recent jobs.
    -   Shows a user-friendly message for empty records.
    -   Includes a dedicated Refresh button.
    -   Job rows are clickable and support smooth navigation.

**Job Details Page Functionality**

-   Header/Navigation
    -   Breadcrumb supports convenient navigation back to the Job Explorer Page and the Home Page.
-   Job Info Section
    -   Displays the project name as the title, handles null scenarios.
    -   Displays user-friendly, copiable project info with a confetti animation on load.
-   Metrics & Charts
    -   Job Metrics Card shows data with units for 4 metrics: CPU, Memory, Walltime, and Storage.
    -   Supports a 2-colour level scheme for all 4 metrics.
    -   Pie Chart shows usage percentage for all 4 metrics, with tooltips and accurate display animation.
-   Suggestion Section
    -   Displays performance suggestions for all 4 metrics, using 4-colour level scheme.

**Testing and Reviewer Guidance**
To review these changes, please focus on the following workflow and areas:

-   Home Page Flow:
    -   Verify successful file upload, navigation, and error states for invalid/duplicate files.
-   Job Details Page:
    -   Ensure the metrics and suggestions display the correct colors and values.
-   UI/UX: Check that all navigations and animations (confetti, pie chart) function as intended.
-   Areas for Specific Scrutiny:
    -   Please pay close attention to the error handling and validation logic in the File Upload component.
    -   Verify the consistency of the colored level scheme across the Metrics Card, Pie Chart, and Suggestions sections.
-   Closes #[W16ACAKE-5/25/7/9/10/34/38/4/6/12/24/35/37]
