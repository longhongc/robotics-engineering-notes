# PCA and LDA: Dimensionality Reduction through Rayleigh Quotients

PCA and Fisher LDA both replace a high-dimensional vector with a small number
of linear projections. What differs is the information they consider worth
keeping. PCA preserves directions of large **total variance**; LDA preserves
directions that distinguish known groups, relative to the variation within
those groups.

A useful example is a school trying to distinguish ordinary and mathematics
honors classes using scores in other subjects. A direction along which all
students vary greatly may say little about the class they belong to. A much
smaller variation in another direction can be highly discriminative. The
coefficient vector is a direction, not a measure of its own length: normally
we normalize eigenvectors, and it is their eigenvalues that measure variance
or discriminative power.

![A computed example where PCA preserves a large within-class variation while LDA separates the classes.](assets/pca-lda-projections.png)

*Figure 1. Two synthetic classes with identical within-class covariance. PCA
and LDA are computed from these points. The lower-dimensional distributions
show why high variance need not imply useful classification information.*

This example motivates the difference without implying that the methods
always select perpendicular directions.

## 1. Projection and the Rayleigh quotient

Let \(x_i\in\mathbb R^d\) be observations and \(\mu\) their mean.
For a projection direction \(w\), the scalar feature is
\(z_i=w^T(x_i-\mu)\). Define the empirical covariance with divisor \(N\):

\[
\Sigma=\frac1N\sum_{i=1}^N(x_i-\mu)(x_i-\mu)^T.
\]

Then the projected variance is \(w^T\Sigma w\). Since only the
direction matters, PCA maximizes the ordinary Rayleigh quotient:

\[
R_\Sigma(w)=\frac{w^T\Sigma w}{w^Tw}.
\]

For a real symmetric matrix \(A\), this quotient is the weighted average
of the eigenvalues, with weights given by squared projections onto the
orthonormal eigenvectors. It takes its maximum on the leading eigenspace.

??? note "Derivation: projected variance and Rayleigh quotient"
    The centered projected observations have mean zero. Thus
    \(N^{-1}\sum_i z_i^2=N^{-1}\sum_i w^T(x_i-\mu)(x_i-\mu)^Tw=w^T\Sigma w\).

    Write \(A=U\Lambda U^T\), \(w=Uc\), and \(c=U^Tw\). Then

    $$R_A(w)=\frac{c^T\Lambda c}{c^Tc}=\frac{\sum_i\lambda_i c_i^2}{\sum_i c_i^2}.$$

    The weights \(c_i^2/\sum_j c_j^2\) are nonnegative and sum to one.
    Hence the quotient is between the smallest and largest eigenvalues and
    attains the upper bound exactly on the leading eigenspace.

## 2. PCA as an eigenvalue problem

The quotient is invariant to nonzero rescaling of \(w\), so it is
equivalent to maximizing \(w^T\Sigma w\) subject to \(w^Tw=1\).
The Lagrange multiplier gives

\[
\Sigma w=\lambda w.
\]

Select the largest eigenvalue, which equals the corresponding projected
variance. For \(r\) orthonormal directions, use the leading \(r\)
eigenvectors as the columns of \(W\), and project by \(W^T(x-\mu)\).
PCA also minimizes Euclidean reconstruction error for an orthonormal subspace
of that dimension. The reconstruction is \(WW^T(x-\mu)+\mu\); LDA does
not generally minimize this error.

??? note "Derivation: stationary point of PCA"
    Define \(\mathcal L=w^T\Sigma w-\lambda(w^Tw-1)\).
    Symmetry of \(\Sigma\) gives
    \(\nabla_w\mathcal L=2\Sigma w-2\lambda w=0\), hence
    \(\Sigma w=\lambda w\). Multiplying by \(w^T\) and imposing the
    constraint yields \(w^T\Sigma w=\lambda\). The Rayleigh quotient
    bound above establishes that the largest eigenvalue, rather than an
    arbitrary stationary point, is the global maximum.

??? note "Derivation: variance preservation and reconstruction error"
    For orthonormal columns of \(W\), \(WW^T\) is the orthogonal projector.
    Pythagoras gives the mean squared reconstruction error
    \(\mathrm{tr}(\Sigma)-\mathrm{tr}(W^T\Sigma W)\). The first term is fixed,
    so minimizing this error is equivalent to maximizing the retained variance.

## 3. What LDA considers useful variance

Suppose there are \(C\) labeled classes \(\mathcal C_k\), containing
\(N_k\) observations each. Class means are \(\mu_k\), and the global
mean is \(\mu=N^{-1}\sum_k N_k\mu_k\).

\[
S_W=\sum_{k=1}^C\sum_{x_i\in\mathcal C_k}
(x_i-\mu_k)(x_i-\mu_k)^T,
\]

\[
S_B=\sum_{k=1}^C N_k(\mu_k-\mu)(\mu_k-\mu)^T,
\qquad
S_T=S_W+S_B=N\Sigma.
\]

All three are scatter matrices, not normalized covariance matrices.
\(S_W\) measures spread around each class's own mean; \(S_B\) measures
the spread of the class means around the global mean, weighted by class size.
PCA uses both kinds of spread as variance; Fisher LDA seeks large
between-class scatter relative to within-class scatter.

??? note "Derivation: total scatter decomposition"
    For \(x_i\in\mathcal C_k\), write
    \(x_i-\mu=(x_i-\mu_k)+(\mu_k-\mu)\).
    Expand the outer product and sum within each class. Both cross terms vanish
    because \(\sum_{x_i\in\mathcal C_k}(x_i-\mu_k)=0\).
    The remaining two sums are exactly \(S_W\) and \(S_B\).

The projected versions of the two scatters are \(w^TS_Bw\) and
\(w^TS_Ww\). Fisher's criterion is therefore a generalized Rayleigh quotient:

\[
J(w)=\frac{w^TS_Bw}{w^TS_Ww}.
\]

A direction can be useful even if the numerator is modest, provided the
within-class variation is smaller still.

## 4. Fisher LDA as a generalized eigenvalue problem

Assume \(S_W\) is positive definite for now. The scale-invariant quotient
can be maximized with the constraint \(w^TS_Ww=1\). Compare it with
PCA's constraint \(w^TIw=1\).

\[
\boxed{S_Bw=\lambda S_Ww}
\]

The largest generalized eigenvalue gives the maximum Fisher criterion.

??? note "Derivation: stationary point of Fisher LDA"
    Use \(\mathcal L=w^TS_Bw-\lambda(w^TS_Ww-1)\).
    Both matrices are symmetric, so stationarity requires
    \(2S_Bw-2\lambda S_Ww=0\). Left-multiplication by \(w^T\)
    gives \(\lambda=J(w)\).
    The whitening argument in the next section reduces global maximization
    to the ordinary symmetric Rayleigh quotient.

## 5. Whitening: turn the generalized problem into a symmetric one

For symmetric \(A\) and positive-definite \(B\), the equation
\(Aw=\lambda Bw\) can be rewritten as \(B^{-1}Aw=\lambda w\).
But \(B^{-1}A\) need not be symmetric. Instead, define

\[
M=B^{-1/2}AB^{-1/2},\qquad
v=B^{1/2}w.
\]

Then

\[
Mv=\lambda v,\qquad w=B^{-1/2}v.
\]

The matrix \(M\) is symmetric, so choose an orthonormal eigenbasis in
the new coordinate system. The corresponding generalized directions obey
\(w_i^TBw_j=\delta_{ij}\), not necessarily Euclidean orthogonality.

![A quadratic constraint ellipse becomes a unit circle under the change of variables.](assets/generalized-metric-whitening.png)

*Figure 2. The same constraint vectors are transformed by the computed
symmetric square root of B. The ellipse in coefficient space becomes a
unit circle. This is the coordinate change used to solve the optimization.*

??? note "Derivation: whitening and B-orthogonality"
    Spectrally decompose \(B=U\Lambda U^T\), with positive diagonal
    entries in \(\Lambda\), and define
    \(B^{-1/2}=U\Lambda^{-1/2}U^T\). Then
    \(B^{-1/2}BB^{-1/2}=I\).

    Substituting \(w=B^{-1/2}v\) into the generalized equation and
    left-multiplying by \(B^{-1/2}\) yields
    \(B^{-1/2}AB^{-1/2}v=\lambda v\).

    Equivalently, the objective becomes

    $$\frac{w^TAw}{w^TBw}=\frac{v^T(B^{-1/2}AB^{-1/2})v}{v^Tv}.$$

    Since \(v_i^Tv_j=\delta_{ij}\), the mapping back gives
    \(w_i^TBw_j=v_i^Tv_j=\delta_{ij}\).

For LDA take \(A=S_B\), \(B=S_W\).
In **data space**, whitening uses \(\tilde x=S_W^{-1/2}(x-\mu)\)
(the inverse square root, rather than the coefficient change in Figure 2).
It transforms the scatters to

\[
\tilde S_W=I,\qquad
\tilde S_B=S_W^{-1/2}S_BS_W^{-1/2}.
\]

Thus LDA is within-class whitening followed by a PCA-like eigendecomposition
of the **weighted class means**, not PCA of all whitened observations.
Every class uses the same transformation. This whitens the pooled scatter;
individual classes need not become isotropic unless their scatter shapes
agree appropriately. The Gaussian classifier is discussed in
[the probabilistic interpretation note](../probability/geometric-optimization-gaussian-models.md).

If \(S_W\) is singular or ill-conditioned, the inverse-square-root formula
does not directly apply. Regularizing with \(S_W+\epsilon I\) is one
possible approach; nullspace and reduced-rank methods are separate topics.

## 6. More than two classes

With \(r\) projection directions in \(W\), PCA maximizes
\(\mathrm{tr}(W^T\Sigma W)\) under \(W^TW=I\).
The corresponding Fisher formulation maximizes
\(\mathrm{tr}(W^TS_BW)\) under \(W^TS_WW=I\).
The solution uses the leading generalized eigenvectors.

The number of nonzero discriminant directions cannot exceed
\(\min(d,C-1)\). It may be smaller if class means are affinely dependent.
This is a limit on the **projection dimension**, not the number of
classification boundaries.

??? note "Derivation: the C-1 dimensional bound"
    Let the columns of \(D\) be \(\sqrt{N_k}(\mu_k-\mu)\).
    Then \(S_B=DD^T\), and
    \(D[\sqrt{N_1},\ldots,\sqrt{N_C}]^T=0\).
    Thus \(\mathrm{rank}(S_B)=\mathrm{rank}(D)\leq\min(d,C-1)\).
    Invertible whitening preserves rank, so the whitened symmetric
    between-class scatter has at most that many nonzero eigenvalues.

The classifier can still compare all \(C\) class scores simultaneously;
see [Gaussian classification and clustering](../probability/gaussian-classification-clustering.md).

## Takeaway

PCA selects directions of large total variance in the Euclidean metric;
Fisher LDA selects directions of large between-class scatter in the
within-class metric. Whitening makes the generalized metric Euclidean,
explaining why their eigenvalue problems are so closely related.

Related notes: [spectral decomposition](eigendecomposition-vs-spectral-decomposition.md)
and [covariance, centering and trace](../probability/centering-covariance-trace-n-minus-1.md).
