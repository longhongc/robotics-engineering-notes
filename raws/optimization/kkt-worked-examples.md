# Solving Optimization Problems with KKT Conditions: Worked Examples

This note is a companion to [Lagrangian Duality and KKT Conditions: A Geometric Understanding](lagrangian-duality-and-kkt.md). The goal is to understand how to actually solve a constrained optimization problem using KKT, not just memorize the four conditions.

## The solving process

Before solving the KKT equations, I want to know whether finding a point that satisfies them is enough.

The key equation from the previous note is

\[
f(\hat x)=\mathcal L(\hat x,\lambda^*)
\leq\mathcal L(z,\lambda^*)\leq f(z)
\quad\text{for every feasible }z.
\]

The middle inequality is the important one. In a convex problem, stationarity guarantees it. In a nonconvex problem, I may have to prove global Lagrangian minimization separately.

![Decision flow for convexity, Slater's condition, and verifying KKT candidates.](assets/kkt-solving-flow.png)

My usual workflow is:

1. **Check convexity.** Is the objective convex, every inequality constraint function convex, and every equality constraint affine?
2. **Check Slater's condition if applicable.** Find one strictly feasible point (in the relative interior of the domain). For affine constraints, ordinary feasibility is sufficient under the refined condition. When the primal optimal value is finite, Slater guarantees strong duality and dual attainment. Assuming the primal minimum is attained, an optimal KKT pair exists.
3. **Set up the Lagrangian and KKT conditions.** Use stationarity and complementary slackness to solve for the candidate and multipliers. For inequalities, split into active/inactive cases when useful.
4. **Verify primal and dual feasibility.** Reject candidates that violate the constraints or multiplier sign restrictions.
5. **Certify optimality.** If the Lagrangian is convex, stationarity already establishes its global minimum. Otherwise, verify global Lagrangian minimization independently if using the inequality certificate.

Notice that Slater's condition is about **existence**. Convexity is about the **sufficiency** of stationarity and the other KKT conditions. Even if Slater fails, a KKT pair for a convex problem still certifies global optimality. We simply lose the automatic guarantee of finding such a pair.

If the problem is nonconvex, KKT candidates are not automatically global optima. The global Lagrangian certificate may not exist at all if there is a positive duality gap. In that case, other global optimization arguments or methods may be needed.

## Example 1: Two inequality constraints

Consider finding the point nearest to \((8,6)\) within the intersection of a disk and a half-plane:

\[
\min_{x,y} f(x,y)=(x-8)^2+(y-6)^2
\]

subject to

\[
g_1(x,y)=x^2+y^2-25\leq0,
\]

\[
g_2(x,y)=x-3\leq0.
\]

The first constraint is a disk of radius 5, and the second restricts us to the left of the vertical line \(x=3\). The unconstrained optimizer \((8,6)\) lies outside the feasible region.

![Objective contours, the feasible intersection, and candidates from the four active sets.](assets/kkt-inequality-candidates.png)

*The two constraints work together: projecting onto the disk alone or onto the line alone is not sufficient.*

### Step 1: Check convexity and strong duality

The objective and the disk constraint are convex:

\[
\nabla^2f=2I,\qquad\nabla^2g_1=2I.
\]

The second constraint is affine and therefore convex.

The point \((0,0)\) is strictly feasible because \(g_1(0,0)=-25\) and \(g_2(0,0)=-3\). Slater's condition holds. The feasible region is nonempty, closed, and bounded, and the objective is continuous, so a primal minimum is attained.

We now know that:

- Strong duality holds and an optimal multiplier exists.
- The Lagrangian is convex for every dual-feasible multiplier.
- Finding a pair that satisfies all four KKT conditions is enough to prove global optimality.

We do not need to compare all local minima, solve the dual maximization separately, or prove the middle inequality again.

### Step 2: Write the Lagrangian and KKT equations

\[
\mathcal L(x,y,\lambda_1,\lambda_2)
=(x-8)^2+(y-6)^2
+\lambda_1(x^2+y^2-25)+\lambda_2(x-3).
\]

**Stationarity:**

\[
\frac{\partial\mathcal L}{\partial x}
=2(x-8)+2\lambda_1x+\lambda_2=0,
\]

\[
\frac{\partial\mathcal L}{\partial y}
=2(y-6)+2\lambda_1y=0.
\]

Rearranging,

\[
x=\frac{16-\lambda_2}{2(1+\lambda_1)},
\qquad
y=\frac{6}{1+\lambda_1}.
\]

These expressions describe the Lagrangian minimizer for any dual-feasible pair of multipliers.

**Complementary slackness:**

\[
\lambda_1(x^2+y^2-25)=0,
\qquad
\lambda_2(x-3)=0.
\]

**Dual feasibility:**

\[
\lambda_1\geq0,\qquad\lambda_2\geq0.
\]

**Primal feasibility:**

\[
x^2+y^2\leq25,\qquad x\leq3.
\]

### Step 3: Use complementary slackness to identify candidates

Complementary slackness tells me how to split the calculation into cases. For each inequality, either the constraint is active (its boundary equation holds) or its multiplier is zero.

An active constraint can also have multiplier zero, so the cases can overlap in degenerate situations. Here there are four natural cases.

#### Case A: Both multipliers are zero

Set \(\lambda_1=\lambda_2=0\). Stationarity gives the unconstrained minimum:

\[
(x,y)=(8,6).
\]

This violates both constraints, so it is rejected.

#### Case B: Only the disk constraint is used

Set \(\lambda_2=0\) and impose \(x^2+y^2=25\).

Stationarity gives

\[
(x,y)=\left(\frac8{1+\lambda_1},\frac6{1+\lambda_1}\right).
\]

Substituting into the disk boundary equation and using dual feasibility,

\[
\frac{100}{(1+\lambda_1)^2}=25
\implies\lambda_1=1.
\]

The candidate is \((4,3)\). It lies on the disk but violates \(x\leq3\), so it is rejected.

#### Case C: Only the line constraint is used

Set \(\lambda_1=0\) and impose \(x=3\).

Stationarity gives

\[
y=6,\qquad\lambda_2=10.
\]

The candidate is \((3,6)\). Its squared distance from the origin is 45, which exceeds 25, so it is rejected.

#### Case D: Both constraints are active

Impose both boundary equations:

\[
x=3,\qquad x^2+y^2=25.
\]

This produces two intersection points:

\[
(x,y)=(3,4)\quad\text{or}\quad(3,-4).
\]

From the stationarity equation for \(y\),

\[
\lambda_1=\frac6y-1.
\]

For \((3,4)\), we obtain \(\lambda_1=\tfrac12\). The stationarity equation for \(x\) then gives

\[
-10+6\lambda_1+\lambda_2=0
\implies\lambda_2=7.
\]

For \((3,-4)\), we obtain \(\lambda_1=-\tfrac52\) and \(\lambda_2=25\). Although the point is feasible and satisfies complementary slackness and stationarity, the disk multiplier violates dual feasibility.

### Step 4: Verify the four conditions

| Candidate | Multipliers \((\lambda_1,\lambda_2)\) | Result |
| --- | --- | --- |
| \((8,6)\) | \((0,0)\) | Violates both constraints |
| \((4,3)\) | \((1,0)\) | Violates the line constraint |
| \((3,6)\) | \((0,10)\) | Violates the disk constraint |
| \((3,-4)\) | \((-5/2,25)\) | Violates dual feasibility |
| \((3,4)\) | \((1/2,7)\) | Satisfies all four KKT conditions |

At the remaining candidate,

\[
(x^*,y^*)=(3,4),\qquad
(\lambda_1^*,\lambda_2^*)=\left(\frac12,7\right).
\]

Both constraints are satisfied with equality, both multipliers are positive, and the two stationarity equations hold.

Since the problem is convex, we can immediately conclude that this candidate is the global optimum. The objective is strictly convex and the feasible set is convex, so the primal optimizer is unique.

\[
p^*=f(3,4)=(-5)^2+(-2)^2=29.
\]

We enumerated all cases for learning purposes. In practice, if we find **one** KKT pair in a convex problem, we can stop without solving the other cases.

### Step 5: See the landscape bending explicitly

We already have the solution. The following calculation is optional, but it helps connect the example with the geometric intuition from the previous note.

Substitute the optimal multipliers into the Lagrangian and complete the square:

\[
\begin{aligned}
\mathcal L(x,y,\tfrac12,7)
&=(x-8)^2+(y-6)^2
+\tfrac12(x^2+y^2-25)+7(x-3)\\
&=29+\tfrac32\left[(x-3)^2+(y-4)^2\right].
\end{aligned}
\]

![Comparison of the original objective landscape and the Lagrangian at the optimal multipliers.](assets/kkt-inequality-landscape.png)

*The original objective reaches its unconstrained minimum at (8,6). After bending, the Lagrangian reaches its unconstrained minimum at (3,4), which is also the constrained optimizer.*

We can now directly see the central inequality:

- The Lagrangian minimum is 29.
- At \((3,4)\), complementary slackness preserves the original value of 29.
- For every feasible point, dual feasibility guarantees that its Lagrangian value is no greater than its original cost.

Thus, for any feasible \(z=(z_x,z_y)\),

\[
29=\mathcal L(3,4,\tfrac12,7)
\leq\mathcal L(z,\tfrac12,7)\leq f(z).
\]

This also proves \(q(\tfrac12,7)=p^*=29\). There is no need to explicitly maximize the dual function once we have this certificate.

### What if one constraint is inactive at the optimum?

Move the line to \(x\leq 9/2\), keeping the objective and disk unchanged. Now the disk-only candidate \((4,3)\) is feasible and the line constraint is strictly inactive:

\[
g_2(4,3)=4-\frac92=-\frac12.
\]

Complementary slackness requires \(\lambda_2=0\). The disk multiplier remains \(\lambda_1=1\).

This pair satisfies all four conditions, so \((4,3)\) is the global optimizer for the modified problem, with cost 25. We do not need to examine the both-active case.

An inactive constraint is not removed from the original problem: it just requires no bending at this optimum.

## What changes if the problem is nonconvex?

The process of writing the Lagrangian and solving the KKT equations is similar, but the conclusion changes.

- If the problem is convex, a feasible KKT pair is sufficient, whether or not Slater's condition was established.
- If the problem is nonconvex but the Lagrangian is convex in the primal variables at the candidate multiplier, the same certificate still works.
- Otherwise, stationarity alone does not establish global Lagrangian minimization. For a fixed dual-feasible multiplier, if the unconstrained differentiable Lagrangian attains its global minimum, we could theoretically enumerate all stationary points and compare their values. Finding all such points can be prohibitively hard.
- Even if we can minimize the Lagrangian globally for a chosen multiplier, a positive duality gap means that no choice of dual-feasible multiplier will give the desired global certificate.

So a failed Slater check is not a reason to abandon KKT, and a failed global Lagrangian certificate is not proof that the candidate is nonoptimal. The guarantee and the method of verification are different.

## Example 2: Equality constraint

Keep the same objective but replace the two inequality constraints with the affine equality

\[
\min_{x,y}(x-8)^2+(y-6)^2
\quad\text{subject to}\quad x+y=6.
\]

The solution is the point on this line nearest to \((8,6)\).

![Objective contours, equality constraint line, its normal, and the closest feasible point.](assets/kkt-equality-projection.png)

### Step 1: Check convexity and feasibility

The objective is strictly convex and the equality constraint is affine. The point \((6,0)\) is feasible, the objective is coercive (grows without bound as the variables grow), and the feasible line is closed. The primal minimum is attained and strong duality holds.

Unlike the inequality case, no strict inequality needs to be checked.

### Step 2: Write the Lagrangian and stationarity

\[
\mathcal L(x,y,\nu)
=(x-8)^2+(y-6)^2+\nu(x+y-6).
\]

The equality multiplier is unrestricted in sign.

\[
2(x-8)+\nu=0,
\qquad
2(y-6)+\nu=0.
\]

Rearranging,

\[
x=8-\frac\nu2,\qquad y=6-\frac\nu2.
\]

### Step 3: Impose primal feasibility

Substitute these expressions into the equality:

\[
x+y=14-\nu=6
\implies\nu^*=8.
\]

Therefore,

\[
(x^*,y^*)=(4,2),\qquad p^*=32.
\]

Because the Lagrangian is convex, we only needed to solve stationarity and primal feasibility. There is no sign restriction or complementary slackness equation to impose for the equality.

Geometrically,

\[
\nabla f(4,2)=(-8,-8),
\qquad
\nabla h(4,2)=(1,1).
\]

The objective gradient is balanced by \(8\nabla h\). It is orthogonal to the tangent vector \((1,-1)\), which is the direction along the feasible line.

Substituting the multiplier confirms the same landscape-bending intuition:

\[
\mathcal L(x,y,8)=32+(x-4)^2+(y-2)^2.
\]

Again, the unconstrained global minimum of the Lagrangian coincides with the original constrained minimum, and the original cost is preserved.

## Summary

The main idea is to identify what we can skip:

- **Convexity + KKT:** no separate global minimization check is needed.
- **Slater + finite primal optimum + attainment:** a KKT pair is guaranteed to exist in the differentiable convex setting.
- **Inequalities:** use complementary slackness to determine which constraints need nonzero multipliers, then verify primal and dual feasibility.
- **Affine equality constraints with convex objective:** solve stationarity and primal feasibility only.

In both examples, the same inequality certificate justifies the solution. The conditions are not four unrelated tests; they work together to make the unconstrained Lagrangian minimum a valid global optimum of the original problem.

## Related material

- [Lagrangian duality and KKT conditions: a geometric understanding](lagrangian-duality-and-kkt.md)
- [Convexity basics: sets, functions, and optimization](convexity-basics-sets-functions-and-optimization.md)
- [Linear programming duality](linear-programming-duality-linear-algebra.md)
- [Interior-point methods, barriers, and Newton steps](interior-point-method-barrier-and-newton.md)
