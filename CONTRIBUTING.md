# Contributing to KISS - Indeed Jobs Summarizer

Thank you for your interest in contributing to KISS! This document provides guidelines for contributing to the project.

## 🤝 How to Contribute

### Reporting Issues
1. Check existing issues to avoid duplicates
2. Use the issue template for bug reports
3. Include steps to reproduce, expected vs actual behavior
4. Add screenshots if applicable

### Feature Requests
1. Explain the use case and benefit
2. Consider if it aligns with the "Keep It Simple" philosophy
3. Provide implementation suggestions if possible

### Code Contributions
1. Fork the repository
2. Create a feature branch from `main`
3. Make your changes with proper testing
4. Submit a pull request with clear description

## 🛠️ Development Setup

### Prerequisites
- Node.js 16+ (for development tools)
- Chrome browser with developer mode
- Git

### Local Development
```bash
# Clone your fork
git clone https://github.com/yourusername/kiss-indeed-jobs.git
cd kiss-indeed-jobs

# Create feature branch
git checkout -b feature/your-feature-name

# Make changes and test
# Load extension in Chrome developer mode
# Test functionality thoroughly

# Commit changes
git add .
git commit -m "feat: add your feature description"

# Push and create PR
git push origin feature/your-feature-name
```

## 📋 Code Style Guidelines

### JavaScript
- Use ES6+ features appropriately
- Follow consistent naming conventions (camelCase for variables/functions)
- Add JSDoc comments for functions
- Handle errors properly with try/catch blocks

### CSS
- Use BEM methodology for class names
- Keep styles modular and scoped
- Use CSS variables for consistent theming
- Include responsive design considerations

### HTML
- Use semantic HTML5 elements
- Include proper alt text for images
- Maintain accessibility standards
- Keep structure clean and readable

## 🧪 Testing Guidelines

### Manual Testing
- Test on different Indeed job page layouts
- Verify button functionality
- Test API integration with valid/invalid keys
- Check responsive design

### Console Testing
- Check for JavaScript errors
- Verify message passing between scripts
- Monitor API requests/responses
- Test error scenarios

## 📝 Pull Request Process

### Before Submitting
- [ ] Code follows style guidelines
- [ ] All tests pass
- [ ] Documentation updated if needed
- [ ] No console errors
- [ ] Extension loads without issues

### PR Description
- Clear title describing the change
- Detailed description of what was changed
- Links to related issues
- Steps to test the changes
- Screenshots if UI changes

## 🏷️ Commit Message Format

Use conventional commits:
- `feat:` for new features
- `fix:` for bug fixes
- `docs:` for documentation changes
- `style:` for formatting changes
- `refactor:` for code refactoring
- `test:` for adding tests
- `chore:` for maintenance tasks

## 🚀 Release Process

Releases are tagged following semantic versioning:
- `MAJOR.MINOR.PATCH`
- Major: Breaking changes
- Minor: New features (backward compatible)
- Patch: Bug fixes

## 📞 Getting Help

- Create an issue for questions
- Join discussions in existing issues
- Check documentation first
- Review existing code for patterns

## 🎯 Project Philosophy

KISS follows the "Keep It Simple, Stupid" principle:
- Simple, clean code
- Minimal dependencies
- Clear, focused features
- User-friendly interface

When contributing, consider if your change aligns with this philosophy.

---

Thank you for contributing to KISS! 🎉
