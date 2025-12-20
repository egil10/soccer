# Contributing to Football Analytics MVP

Thank you for your interest in contributing! This guide will help you get started.

---

## 🚀 Quick Start

1. **Fork the repository**
2. **Clone your fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/soccer.git
   cd soccer
   ```
3. **Install dependencies**
   ```bash
   npm install
   ```
4. **Create a branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

---

## 📋 Development Workflow

### 1. Make Your Changes

- Follow the existing code style
- Add comments for complex logic
- Update documentation if needed

### 2. Test Your Changes

```bash
# Run the development server
npm run dev

# Test metrics computation
npm run compute

# Check TypeScript errors
npm run lint
```

### 3. Commit Your Changes

Use clear, descriptive commit messages:

```bash
git add .
git commit -m "feat: add player comparison feature"
```

**Commit message format:**
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting)
- `refactor:` - Code refactoring
- `test:` - Adding tests
- `chore:` - Maintenance tasks

### 4. Push and Create PR

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub.

---

## 🎯 Areas for Contribution

### High Priority

- [ ] Implement actual scraping logic for fotball.no
- [ ] Add data visualization (charts, graphs)
- [ ] Improve mobile responsiveness
- [ ] Add player comparison feature
- [ ] Implement league tables

### Medium Priority

- [ ] Add more advanced metrics (xG, possession-adjusted)
- [ ] Improve error handling
- [ ] Add unit tests
- [ ] Optimize performance
- [ ] Add export functionality (CSV, PDF)

### Low Priority

- [ ] Dark mode
- [ ] Internationalization (i18n)
- [ ] Historical season comparisons
- [ ] Social sharing features

---

## 📝 Code Style Guidelines

### TypeScript

- Use TypeScript for all new code
- Define interfaces for all data structures
- Avoid `any` type
- Use meaningful variable names

**Good:**
```typescript
interface PlayerStat {
  playerId: string;
  totalGoals: number;
}

function calculateGoalsPerMatch(stats: PlayerStat): number {
  return stats.totalGoals / stats.matchesPlayed;
}
```

**Bad:**
```typescript
function calc(s: any): number {
  return s.g / s.m;
}
```

### React Components

- Use functional components
- Use TypeScript for props
- Keep components focused and small
- Use meaningful component names

**Good:**
```typescript
interface PlayerCardProps {
  player: Player;
  onSelect: (id: string) => void;
}

export function PlayerCard({ player, onSelect }: PlayerCardProps) {
  return (
    <div onClick={() => onSelect(player.id)}>
      <h3>{player.name}</h3>
    </div>
  );
}
```

### CSS/Tailwind

- Use Tailwind utility classes
- Keep custom CSS in `globals.css`
- Follow the existing design system
- Maintain high contrast for readability

---

## 🧪 Testing

Currently, the project doesn't have automated tests. Adding tests is a great contribution!

**Suggested testing framework:**
- Jest for unit tests
- React Testing Library for component tests
- Playwright for E2E tests

---

## 📚 Documentation

When adding features, update:

- **README.md** - If it affects setup or usage
- **docs/DEVELOPMENT.md** - If it changes architecture
- **docs/DATA_SCHEMAS.md** - If it changes data format
- **docs/QUICKSTART.md** - If it affects getting started

---

## 🐛 Reporting Bugs

When reporting bugs, include:

1. **Description** - What happened?
2. **Steps to reproduce** - How can we reproduce it?
3. **Expected behavior** - What should happen?
4. **Screenshots** - If applicable
5. **Environment** - OS, Node version, browser

**Template:**

```markdown
## Bug Description
[Clear description of the bug]

## Steps to Reproduce
1. Go to '...'
2. Click on '...'
3. See error

## Expected Behavior
[What should happen]

## Screenshots
[If applicable]

## Environment
- OS: Windows 11
- Node: 18.17.0
- Browser: Chrome 120
```

---

## 💡 Feature Requests

When requesting features:

1. **Use case** - Why is this needed?
2. **Proposed solution** - How should it work?
3. **Alternatives** - What else did you consider?

---

## 🔍 Code Review Process

All contributions go through code review:

1. **Automated checks** - Linting, type checking
2. **Manual review** - Code quality, design
3. **Testing** - Functionality verification
4. **Documentation** - Ensure docs are updated

**Review criteria:**
- Code quality and style
- Test coverage (when applicable)
- Documentation updates
- Performance impact
- Security considerations

---

## 🚫 What NOT to Contribute

Please avoid:

- Breaking changes without discussion
- Large refactors without prior approval
- Features that significantly increase complexity
- Code that violates data source terms of service
- Scraping code (keep it local only)

---

## 📜 Legal

By contributing, you agree that:

- Your contributions will be licensed under MIT
- You have the right to submit the contribution
- You understand the ethical guidelines around data scraping

---

## 🎓 Learning Resources

New to the project? Check out:

- **[docs/QUICKSTART.md](docs/QUICKSTART.md)** - Get started
- **[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)** - Architecture
- **[docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md)** - File layout

New to the technologies?

- **Next.js** - [nextjs.org/docs](https://nextjs.org/docs)
- **TypeScript** - [typescriptlang.org/docs](https://www.typescriptlang.org/docs/)
- **Tailwind CSS** - [tailwindcss.com/docs](https://tailwindcss.com/docs)

---

## 💬 Questions?

- Open an issue for questions
- Check existing issues first
- Be respectful and constructive

---

## ✅ Contribution Checklist

Before submitting a PR:

- [ ] Code follows style guidelines
- [ ] TypeScript compiles without errors
- [ ] App runs without errors
- [ ] Documentation is updated
- [ ] Commit messages are clear
- [ ] Branch is up to date with main

---

Thank you for contributing! 🎉
