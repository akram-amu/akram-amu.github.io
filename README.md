# Md Ahmod Akram Choudhury

AI engineer and MCA student at Aligarh Muslim University. I build AI assistants, retrieval systems, and machine learning applications.

[Portfolio](https://akramchy.app/) · [LinkedIn](https://www.linkedin.com/in/md-ahmod-akram-choudhury/) · [LeetCode](https://leetcode.com/u/akram2001/) · [Email](mailto:ahmodakramchoudhury@gmail.com)

[![Portfolio preview](assets/preview.png)](https://akramchy.app/)

## Selected work

- [ChatAMU](https://amu.akramchy.app/chat) searches university web pages and PDFs, retrieves relevant passages, and links students to the original documents. [Read the implementation](https://github.com/mdakram2001/AMU-Utilities/tree/main/chatamu).
- [JobScout AI](https://github.com/mdakram2001/Job-Finder-AI-Agent) uses LangGraph agents to parse résumés, discover jobs, and match skills to requirements.
- [Agentic Chatbot](https://github.com/mdakram2001/ChatbotProject) uses SQLite checkpoints to resume conversations and supports human review of agent actions.
- [AMU Utilities](https://github.com/mdakram2001/AMU-Utilities) includes a semester result portal, an MCP server, and placement practice tools.
- [Emotion Detection](https://github.com/mdakram2001/Emotion-Detection-Mlops-Pipeline) uses DVC to reproduce the stages of a text classification pipeline.
- [Gurgaon Real Estate](https://github.com/mdakram2001/Real-Estate-App) brings price estimation, area comparisons, and recommendations together in Streamlit.

## Running the portfolio

This is a static site. Run `python -m http.server 8000 --bind 127.0.0.1` in the project folder and open [localhost](http://127.0.0.1:8000/). No build step or API keys are needed.

- Edit project descriptions, case studies, links, and skills in `index.html`. Shared SVG marks live at the end of the document to avoid separate icon requests.
- `style.css` controls the layout, color themes, and transitions. `script.js` handles navigation, dialogs, filters, and accessibility controls.
- The hero uses a pre-rendered 3D trefoil. The browser selects `assets/knot-small.webp` at widths up to 740px and `assets/knot.webp` above that. Short CSS animations run on entry and interaction. The motion button remembers your preference.
- The public [résumé](assets/Akram-Choudhury-Resume.pdf) is a separate PDF. Replace it when you update the website’s credentials.
- Contact uses an email link and a copy button. The site collects no form submissions.
- Keep `CNAME` and the `assets` folder with the site when publishing.

The site uses self-hosted [Manrope](assets/fonts/manrope-LICENSE.txt). The downloadable résumé also uses [Inter](assets/fonts/inter-LICENSE.txt). Technology and social marks come from [Simple Icons](https://simpleicons.org/) and belong to their respective owners.
