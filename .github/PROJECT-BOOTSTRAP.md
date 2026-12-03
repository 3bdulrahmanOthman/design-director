# GitHub Project Bootstrap

This guide provisions the repository's custom labels and one linked GitHub Project using the GitHub CLI. It is a maintainer-run setup step; it does not change runtime skill behavior.

## Prerequisites

- GitHub CLI installed.
- Run from a clone of this repository.
- Authenticate as an account with repository administration access.
- GitHub Projects requires the `project` OAuth scope. Refresh the existing CLI authentication if necessary:

```bash
gh auth status
gh auth refresh -s project
```

Do not paste a token into this repository or a chat. The CLI stores and uses its own local authentication.

## 1. Synchronize labels

The catalog is `.github/labels.yml`. The following command reads that simple, repository-owned YAML shape and creates or updates its labels. `--force` updates matching label metadata without deleting unrelated labels.

```bash
REPO="3bdulrahmanOthman/design-director"

awk '
  /^  - name: / {
    if (name != "") printf "%s\t%s\t%s\n", name, color, description
    name = $0; sub(/^  - name: /, "", name)
    color = ""; description = ""
    next
  }
  /^    color: / {
    color = $0; sub(/^    color: /, "", color)
    next
  }
  /^    description: / {
    description = $0; sub(/^    description: /, "", description)
    next
  }
  END {
    if (name != "") printf "%s\t%s\t%s\n", name, color, description
  }
' .github/labels.yml |
while IFS="$(printf '\t')" read -r name color description; do
  gh label create "$name" \
    --color "$color" \
    --description "$description" \
    --force \
    --repo "$REPO"
done
```

Review the result:

```bash
gh label list --repo 3bdulrahmanOthman/design-director --limit 100
```

The catalog defines orthogonal type, priority, area, and contribution labels. Do not delete GitHub's default labels or unrelated existing labels during synchronization.

## 2. Apply triage labels and create native sub-issue relationships

Run this after synchronizing the labels. It aligns issue type, priority, and area with the triage recorded in each issue body.

```bash
REPO="3bdulrahmanOthman/design-director"

gh issue edit 1 --repo "$REPO" --add-label bug --add-label "priority:p0" --add-label "area:qa"
gh issue edit 2 --repo "$REPO" --add-label documentation --add-label "priority:p0" --add-label "area:release"

gh issue edit 3 --repo "$REPO" --add-label epic --remove-label enhancement --add-label "priority:p1" --add-label "area:system-intelligence"
gh issue edit 4 --repo "$REPO" --add-label feature --remove-label enhancement --add-label "priority:p1" --add-label "area:system-intelligence"
gh issue edit 5 --repo "$REPO" --add-label feature --remove-label enhancement --add-label "priority:p1" --add-label "area:system-intelligence"
gh issue edit 6 --repo "$REPO" --add-label feature --remove-label enhancement --add-label "priority:p1" --add-label "area:system-intelligence"

gh issue edit 7 --repo "$REPO" --add-label epic --remove-label enhancement --add-label "priority:p1" --add-label "area:experience-architecture"
gh issue edit 8 --repo "$REPO" --add-label epic --remove-label enhancement --add-label "priority:p1" --add-label "area:interaction"

gh issue edit 12 --repo "$REPO" --add-label feature --remove-label enhancement --add-label "priority:p1" --add-label "area:experience-architecture"
gh issue edit 13 --repo "$REPO" --add-label feature --remove-label enhancement --add-label "priority:p1" --add-label "area:experience-architecture"
gh issue edit 14 --repo "$REPO" --add-label feature --remove-label enhancement --add-label "priority:p2" --add-label "area:experience-architecture"
gh issue edit 15 --repo "$REPO" --add-label feature --remove-label enhancement --add-label "priority:p1" --add-label "area:interaction"
gh issue edit 16 --repo "$REPO" --add-label feature --remove-label enhancement --add-label "priority:p1" --add-label "area:interaction"
```

The implementation issues should also be connected as native GitHub sub-issues. Run these commands once; they add the parent/child relationships and do not replace the references in the issue bodies:

```bash
gh issue edit 3 --repo "$REPO" --add-sub-issue 4 --add-sub-issue 5 --add-sub-issue 6
gh issue edit 7 --repo "$REPO" --add-sub-issue 12 --add-sub-issue 13 --add-sub-issue 14
gh issue edit 8 --repo "$REPO" --add-sub-issue 15 --add-sub-issue 16
```

Issue #17 is a closed duplicate of #16; do not label it as active work or attach it to the parent.

## 3. Create and link the Project

First inspect existing Projects to avoid creating a duplicate:

```bash
gh project list --owner 3bdulrahmanOthman --limit 100
```

If a project named **Design Director Roadmap** does not already exist, create it:

```bash
gh project create \
  --owner 3bdulrahmanOthman \
  --title "Design Director Roadmap"
```

Copy the project number returned by GitHub and set it below:

```bash
PROJECT_NUMBER="<project-number>"
OWNER="3bdulrahmanOthman"
REPO="design-director"
```

Link it to the repository:

```bash
gh project link "$PROJECT_NUMBER" --owner "$OWNER" --repo "$REPO"
```

New Projects include a Status field. Add the two project-specific fields:

```bash
gh project field-create "$PROJECT_NUMBER" \
  --owner "$OWNER" \
  --name "Priority" \
  --data-type SINGLE_SELECT \
  --single-select-options "P0,P1,P2,P3"

gh project field-create "$PROJECT_NUMBER" \
  --owner "$OWNER" \
  --name "Area" \
  --data-type SINGLE_SELECT \
  --single-select-options "Core,Creative Intelligence,System Intelligence,Experience Architecture,Interaction,QA,Providers,Release"
```

Use the Status field for workflow state. In the Project UI, configure its options as Backlog, Ready, In progress, In review, Done, and Blocked; then set the Board view to use Status as its column field. Use Priority and Area as project fields for sorting and filtering; keep labels for issue classification and discoverability. GitHub's built-in issue status may also be synced with the Project Status field, so enable that workflow only if you want issue status and Project status to stay coupled.

## 4. Add the active work items

The commands below add the active issues and open PRs created during the baseline/governance pass. Issue #17 is a closed duplicate of #16 and is intentionally excluded.

```bash
for number in 1 2 3 4 5 6 7 8 12 13 14 15 16; do
  gh project item-add "$PROJECT_NUMBER" --owner "$OWNER" \
    --url "https://github.com/$OWNER/$REPO/issues/$number"
done

for number in 9 10 11; do
  gh project item-add "$PROJECT_NUMBER" --owner "$OWNER" \
    --url "https://github.com/$OWNER/$REPO/pull/$number"
done
```

## 5. Configure the board view

Open the Project in GitHub and create or switch to a Board view grouped by **Status**. Keep a Table view as the detailed triage view. Useful visible fields are Status, Priority, Area, Assignees, Labels, and Repository.

## 6. Verify

```bash
gh project view "$PROJECT_NUMBER" --owner "$OWNER"
gh project field-list "$PROJECT_NUMBER" --owner "$OWNER" --limit 100
gh project item-list "$PROJECT_NUMBER" --owner "$OWNER" --limit 100
```

Expected initial contents: issues #1–#8 and #12–#16, plus open PRs #9–#11. The closed duplicate #17 must not be added.

## Official GitHub CLI references

- [`gh label create`](https://cli.github.com/manual/gh_label_create) — `--force` creates or updates an existing label's color and description.
- [`gh project`](https://cli.github.com/manual/gh_project) — Projects commands and required `project` authentication scope.
- [`gh project field-create`](https://cli.github.com/manual/gh_project_field-create) — custom single-select fields.
- [`gh project item-add`](https://cli.github.com/manual/gh_project_item-add) — add issues and pull requests to the Project.
- [GitHub CLI reference](https://cli.github.com/manual/gh_help_reference) — includes `gh issue edit --add-sub-issue` and `gh project link`.

## Boundaries

- This setup does not merge PRs, change the default branch, rewrite history, edit tags/releases, or change repository visibility.
- Repository/project permissions are separate: a repository admin may still need to grant/refresh the CLI's `project` scope for Projects operations.
- GitHub Projects is an operational work tracker. Architecture decisions remain in ADRs, durable technical knowledge stays in documentation, and implementation remains in focused PRs.
