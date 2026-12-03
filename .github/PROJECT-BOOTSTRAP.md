# GitHub Project Bootstrap

This guide provisions the repository's custom labels, native issue hierarchy, and one linked GitHub Project using the GitHub CLI. It is a maintainer-run setup step; it does not change Design Director runtime behavior.

The intended execution point is **after PR #9 is merged and before PRs #10 and #11 are merged**. The commands are safe to rerun: they inspect existing labels, relationships, fields, and project items before creating or adding them.

## Prerequisites

- GitHub CLI and `jq` installed.
- Run from a clone of this repository on the latest `main`.
- Authenticate as an account with repository administration and Project-owner access.
- GitHub Projects requires the `project` OAuth scope. Refresh the existing CLI authentication if necessary:

```bash
gh auth status
gh auth refresh -s project
```

Do not paste a token into this repository or a chat. The CLI stores and uses its own local authentication.

Set the repository variables:

```bash
OWNER="3bdulrahmanOthman"
REPO="$OWNER/design-director"
```

## 1. Synchronize labels

The catalog is `.github/labels.yml`. The following command reads that repository-owned YAML shape and creates missing labels or updates matching labels. `--force` updates metadata without deleting unrelated labels.

```bash
set -euo pipefail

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

Verify all 23 catalog entries exist with matching colors and descriptions:

```bash
gh label list --repo "$REPO" --limit 100
```

Do not delete GitHub's default labels or unrelated pre-existing labels.

## 2. Apply issue triage labels

Apply the type, priority, and area labels from the issue's verified triage. The comma-separated form is supported by `gh issue edit --add-label`. The cleanup loop removes the generic `enhancement` label only when it is actually present, making this step safe to rerun.

```bash
set -euo pipefail

for number in 3 4 5 6 7 8 12 13 14 15 16; do
  labels_json="$(gh issue view "$number" --repo "$REPO" --json labels)"
  if jq -e '.labels | any(.name == "enhancement")' <<< "$labels_json" >/dev/null; then
    gh issue edit "$number" --repo "$REPO" --remove-label enhancement
  fi
done

gh issue edit 1 --repo "$REPO" --add-label "bug,priority:p0,area:qa"
gh issue edit 2 --repo "$REPO" --add-label "documentation,priority:p0,area:release"

gh issue edit 3 --repo "$REPO" --add-label "epic,priority:p1,area:system-intelligence"
gh issue edit 4 --repo "$REPO" --add-label "feature,priority:p1,area:system-intelligence"
gh issue edit 5 --repo "$REPO" --add-label "feature,priority:p1,area:system-intelligence"
gh issue edit 6 --repo "$REPO" --add-label "feature,priority:p1,area:system-intelligence"

gh issue edit 7 --repo "$REPO" --add-label "epic,priority:p1,area:experience-architecture"
gh issue edit 8 --repo "$REPO" --add-label "epic,priority:p1,area:interaction"

gh issue edit 12 --repo "$REPO" --add-label "feature,priority:p1,area:experience-architecture"
gh issue edit 13 --repo "$REPO" --add-label "feature,priority:p1,area:experience-architecture"
gh issue edit 14 --repo "$REPO" --add-label "feature,priority:p2,area:experience-architecture"
gh issue edit 15 --repo "$REPO" --add-label "feature,priority:p1,area:interaction"
gh issue edit 16 --repo "$REPO" --add-label "feature,priority:p1,area:interaction"
```

Do not label closed duplicate Issue #17 as active work. It remains a duplicate of #16.

## 3. Create and verify native sub-issue relationships

The intended hierarchy is:

- #3 → #4, #5, #6
- #7 → #12, #13, #14
- #8 → #15, #16

Use the helper below. It reads the parent's existing native `subIssues` and adds only missing children, so rerunning it does not create duplicate relationships.

```bash
set -euo pipefail

ensure_subissues() {
  local parent="$1"
  shift
  local current desired missing

  current="$(gh issue view "$parent" --repo "$REPO" --json subIssues --jq '[(.subIssues // [])[] | .number]')"
  desired="$(printf '%s\n' "$@" | jq -R 'tonumber' | jq -s '.')"
  missing="$(jq -nr --argjson current "$current" --argjson desired "$desired" '$desired - $current | map(tostring) | join(",")')"

  if [ -n "$missing" ]; then
    gh issue edit "$parent" --repo "$REPO" --add-sub-issue "$missing"
  else
    printf 'Parent #%s already has all requested sub-issues.\n' "$parent"
  fi
}

ensure_subissues 3 4 5 6
ensure_subissues 7 12 13 14
ensure_subissues 8 15 16
```

Verify each parent after the operation:

```bash
gh issue view 3 --repo "$REPO" --json number,subIssues
gh issue view 7 --repo "$REPO" --json number,subIssues
gh issue view 8 --repo "$REPO" --json number,subIssues
```

The output must contain exactly the intended child sets. Do not attach Issue #17.

## 4. Create or reuse the GitHub Project

Inspect existing Projects before creating anything:

```bash
gh project list --owner "$OWNER" --limit 100
```

If **Design Director Roadmap** already exists, reuse its project number. Do not create another Project with the same purpose. If it does not exist, create it:

```bash
gh project create --owner "$OWNER" --title "Design Director Roadmap"
```

Set the verified project number:

```bash
PROJECT_NUMBER="<verified-project-number>"
```

Check whether the Project is already linked to the repository:

```bash
gh repo view "$REPO" --json projectsV2 --jq '.projectsV2[] | select(.title == "Design Director Roadmap") | {title, number, url}'
```

Link it only when it is not already linked:

```bash
gh project link "$PROJECT_NUMBER" --owner "$OWNER" --repo "$REPO"
```

Inspect existing fields before creating fields. Create a field only when it is absent; if a same-name field exists with a different data type or options, stop and reconcile it rather than creating a duplicate.

```bash
set -euo pipefail
gh project field-list "$PROJECT_NUMBER" --owner "$OWNER" --limit 100
```

Create the fields if missing:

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

## 5. Add roadmap items without duplicates

Add the 13 active issues and the three PRs that implement this governance/reconciliation work. PR #9 is expected to be merged by this stage, so it is intentionally included as a completed work item rather than misrepresented as an open PR.

The helper checks the current Project item list before adding a URL.

```bash
set -euo pipefail

ensure_project_item() {
  local url="$1"
  local items

  items="$(gh project item-list "$PROJECT_NUMBER" --owner "$OWNER" --format json)"
  if jq -e --arg url "$url" 'any(.. | objects; .url? == $url)' <<< "$items" >/dev/null; then
    printf 'Already in Project: %s\n' "$url"
  else
    gh project item-add "$PROJECT_NUMBER" --owner "$OWNER" --url "$url"
  fi
}

for number in 1 2 3 4 5 6 7 8 12 13 14 15 16; do
  ensure_project_item "https://github.com/$REPO/issues/$number"
done

for number in 9 10 11; do
  ensure_project_item "https://github.com/$REPO/pull/$number"
done
```

Expected target membership after this bootstrap: **13 issues + PRs #9, #10, and #11 = 16 unique intended items**. If an issue or PR is already present, it must not be added twice. If an existing Project contains other unrelated items, preserve them and report them; do not delete or archive anything to force a count of 16. Issue #17 is excluded.

## 6. Populate Priority and Area fields

The issue labels and triage descriptions are the source for these values. Apply the corresponding Project fields after the items have been added.

```bash
set -euo pipefail

set_issue_fields() {
  local number="$1" priority="$2" area="$3"
  local url="https://github.com/$REPO/issues/$number"

  gh project item-edit "$PROJECT_NUMBER" --owner "$OWNER" --url "$url" --field "Priority" --value "$priority"
  gh project item-edit "$PROJECT_NUMBER" --owner "$OWNER" --url "$url" --field "Area" --value "$area"
}

set_issue_fields 1 P0 QA
set_issue_fields 2 P0 Release
set_issue_fields 3 P1 "System Intelligence"
set_issue_fields 4 P1 "System Intelligence"
set_issue_fields 5 P1 "System Intelligence"
set_issue_fields 6 P1 "System Intelligence"
set_issue_fields 7 P1 "Experience Architecture"
set_issue_fields 8 P1 Interaction
set_issue_fields 12 P1 "Experience Architecture"
set_issue_fields 13 P1 "Experience Architecture"
set_issue_fields 14 P2 "Experience Architecture"
set_issue_fields 15 P1 Interaction
set_issue_fields 16 P1 Interaction
```

Do not infer fields for PRs from their branch names. Set their Status based on their actual state after inspecting `gh pr view`.

## 7. Configure Status options and Board view

This step is intentionally a GitHub Project UI step; the CLI commands above do not create or configure Board views or custom Status options.

Open the existing Project in GitHub and:

1. Verify the built-in Status field exists.
2. Configure the workflow options as `Backlog`, `Ready`, `In Progress`, `In Review`, `Done`, and `Blocked`, preserving a clear meaning for each.
3. Create or configure a Board view grouped by Status.
4. Keep a Table view for detailed triage, showing Status, Priority, Area, Assignees, Labels, and Repository.
5. After configuring the options, populate Status values through the CLI:

```bash
set -euo pipefail

set_project_status() {
  local url="$1" value="$2"
  gh project item-edit "$PROJECT_NUMBER" --owner "$OWNER" --url "$url" --field "Status" --value "$value"
}

for number in 3 4 5 6 7 8 12 13 14 15 16; do
  set_project_status "https://github.com/$REPO/issues/$number" "Backlog"
done

if [ "$(gh pr view 10 --repo "$REPO" --json mergedAt --jq '.mergedAt // empty')" ]; then
  set_project_status "https://github.com/$REPO/issues/1" "Done"
else
  set_project_status "https://github.com/$REPO/issues/1" "In Review"
fi

if [ "$(gh pr view 11 --repo "$REPO" --json mergedAt --jq '.mergedAt // empty')" ]; then
  set_project_status "https://github.com/$REPO/issues/2" "Done"
else
  set_project_status "https://github.com/$REPO/issues/2" "In Review"
fi

set_project_status "https://github.com/$REPO/pull/9" "Done"

for number in 10 11; do
  if [ "$(gh pr view "$number" --repo "$REPO" --json mergedAt --jq '.mergedAt // empty')" ]; then
    set_project_status "https://github.com/$REPO/pull/$number" "Done"
  else
    set_project_status "https://github.com/$REPO/pull/$number" "In Review"
  fi
done
```

If a previously merged issue should no longer be Backlog, update its Status from the verified issue state rather than leaving stale workflow state.

If the Project UI is unavailable, leave the Status-option and Board-view sub-steps explicitly blocked. Do not claim that they were configured or that the status commands ran.

## 8. Final verification

Run:

```bash
gh project view "$PROJECT_NUMBER" --owner "$OWNER"
gh project field-list "$PROJECT_NUMBER" --owner "$OWNER" --limit 100
gh project item-list "$PROJECT_NUMBER" --owner "$OWNER" --limit 100
gh issue view 3 --repo "$REPO" --json number,subIssues
gh issue view 7 --repo "$REPO" --json number,subIssues
gh issue view 8 --repo "$REPO" --json number,subIssues
gh pr list --repo "$REPO" --state all --limit 100 --json number,state,mergedAt,url
```

Verify all of the following:

- All 23 catalog labels exist with the expected colors and descriptions; unrelated/default labels remain untouched.
- The 13 active issues have the correct type, priority, and area labels.
- Native sub-issue relationships match the three intended parent-child sets.
- The Project is linked to the repository and contains exactly 16 unique intended items at initial setup.
- Priority and Area fields exist and carry the intended values for all 13 issues.
- Status options and Board/Table views are configured, or explicitly reported as blocked.
- PR statuses in the Project reflect their actual GitHub state.
- Issue #17 remains closed and absent from active project membership.

## Official GitHub CLI references

- [`gh label create`](https://cli.github.com/manual/gh_label_create) — `--force` creates or updates a label's color and description.
- [`gh issue edit`](https://cli.github.com/manual/gh_issue_edit) — comma-separated labels and native `--add-sub-issue` relationships.
- [`gh issue view`](https://cli.github.com/manual/gh_issue_view) — inspect `subIssues` before adding relationships.
- [`gh project`](https://cli.github.com/manual/gh_project) — Projects commands and required `project` authentication scope.
- [`gh project field-create`](https://cli.github.com/manual/gh_project_field-create) — custom single-select fields.
- [`gh project item-add`](https://cli.github.com/manual/gh_project_item-add) — add issues and pull requests.
- [`gh project item-edit`](https://cli.github.com/manual/gh_project_item-edit) — set Priority and Area values.
- [`gh pr list`](https://cli.github.com/manual/gh_pr_list) — inspect open/merged PR states.

## Boundaries

- This setup does not merge PRs, change the default branch, rewrite history, edit tags/releases, or change repository visibility.
- Repository/project permissions are separate: a repository admin may still need to grant/refresh the CLI's `project` scope.
- GitHub Projects is an operational work tracker. Architecture decisions remain in ADRs, durable technical knowledge stays in documentation, and implementation remains in focused PRs.
