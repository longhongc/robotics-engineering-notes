---
tags: [gaussian, least-squares, classification, covariance]
---

# From Geometric Optimization to Gaussian Probabilistic Models

The relationship between Fisher LDA and Gaussian LDA resembles the relationship
between least squares and maximum likelihood estimation (MLE). In both cases,
a geometric criterion can lead to a solution that also has a probabilistic
interpretation. The common mathematical object is the Gaussian quadratic
form: covariance defines the shape of uncertainty, and its inverse defines
the metric in which deviations are measured.

This note builds on [PCA and LDA through Rayleigh quotients](../linear-algebra/pca-lda-rayleigh-quotients.md)
and the existing [least squares, MLE, MAP and Kalman filter note](least_squares_mle_map_kalman_relationship.md).

## 1. Ordinary and generalized least squares

Consider a linear observation model $y=X\theta+\epsilon$.
The geometric least squares problem minimizes the squared residual:

$$
\hat\theta=\arg\min_\theta\|y-X\theta\|_2^2.
$$

If the observation noise is Gaussian with fixed covariance
$R=\sigma^2 I$, the negative log-likelihood differs from the
least squares objective only by a positive scale and an additive constant.
The solutions agree.

For general fixed positive-definite noise covariance $R$,
the negative log-likelihood instead gives generalized least squares:

$$
\hat\theta=\arg\min_\theta
(y-X\theta)^TR^{-1}(y-X\theta).
$$

Or equivalently,

$$
\hat\theta=\arg\min_\theta
\|R^{-1/2}y-R^{-1/2}X\theta\|_2^2.
$$

The same Euclidean least squares calculation now takes place in whitened
observation coordinates. Full column rank of $X$ ensures a unique
solution in this setting; otherwise, additional conventions or
regularization are needed.

??? note "Derivation: Gaussian likelihood and weighted least squares"
    With $r=y-X\theta$, the Gaussian negative log-likelihood is
    $-\log p(y\mid X,\theta)=\tfrac12r^TR^{-1}r+ \tfrac12\log|R|+\tfrac n2\log(2\pi)$, where $n$ is the
    number of observations. Hold $R$ fixed. Its last two terms do not
    affect the optimizer. For $R=\sigma^2I$, the remaining term is
    $\|r\|^2/(2\sigma^2)$.
    For general $R$, the normal equation is
    $X^TR^{-1}X\hat\theta=X^TR^{-1}y$.
    Under full column rank,

    $$\hat\theta=(X^TR^{-1}X)^{-1}X^TR^{-1}y.$$

    The Euclidean whitening expression follows from
    $R^{-1/2}R^{-1/2}=R^{-1}$.

![The same residual vectors before and after whitening by a fixed covariance.](assets/residual-mahalanobis-whitening.png)

*Figure 1. Two synthetic residuals have equal Euclidean length but different
Mahalanobis lengths when the noise is larger in one direction. Whitening
turns the latter into ordinary Euclidean lengths.*

This is a statement about the model for **observation noise**, not a claim
that the features themselves must be Gaussian for ordinary least squares
to be useful.

## 2. Fisher LDA: the geometric decision direction

For two known classes, let $\Delta=\mu_1-\mu_0$ and
$N=N_0+N_1$. Their between-class scatter is proportional to the
rank-one matrix $\Delta\Delta^T$. Under positive-definite
within-class scatter $S_W$, the optimal nonzero discriminant direction
is

$$
w_F\propto S_W^{-1}\Delta.
$$

This is Fisher's geometric view: maximize the projected separation between
the means relative to their pooled within-class spread. It does not require
Gaussian class distributions.

??? note "Derivation: binary Fisher direction"
    The global mean gives $\mu_1-\mu=(N_0/N)\Delta$ and
    $\mu_0-\mu=-(N_1/N)\Delta$. Substitution yields
    $S_B=(N_0N_1/N)\Delta\Delta^T$.
    The generalized eigenvalue equation becomes
    $(N_0N_1/N)\Delta(\Delta^Tw)=\lambda S_Ww$.
    For distinct means, the leading eigenvalue is positive, and this equation
    implies $w\propto S_W^{-1}\Delta$.
    Substituting that direction back verifies it is the only nonzero
    generalized eigendirection up to scaling.

## 3. Gaussian LDA: the probabilistic decision rule

Now model each class by a Gaussian density of the same positive-definite
covariance:

$$
x\mid y=k\sim\mathcal N(\mu_k,\Sigma),
\qquad P(y=k)=\pi_k.
$$

With class labels observed, maximum likelihood estimates the means, priors
and common covariance directly. With the MLE divisor $N$,
$\hat\Sigma=S_W/N$.

Bayes' rule compares $\pi_kp(x\mid y=k)$. Expanding the Gaussian
exponent makes the common quadratic term cancel from the comparison.
For binary classification the log-posterior odds are

$$
\log\frac{p(y=1\mid x)}{p(y=0\mid x)}
=w_G^Tx+b,
$$

$$
w_G=\Sigma^{-1}(\mu_1-\mu_0),
$$

$$
b=-\tfrac12(\mu_1+\mu_0)^T\Sigma^{-1}(\mu_1-\mu_0)
+\log\frac{\pi_1}{\pi_0}.
$$

The model therefore has a linear decision boundary, although the
underlying Gaussian log-density is quadratic.

??? note "Derivation: why the quadratic terms cancel"
    Bayes' rule cancels the common marginal density in the odds:

    $$
    \begin{aligned}
    \log\frac{p(1\mid x)}{p(0\mid x)}
    = {}& \log\frac{\pi_1}{\pi_0}
    -\tfrac12\big[(x-\mu_1)^T\Sigma^{-1}(x-\mu_1) \\
    &-(x-\mu_0)^T\Sigma^{-1}(x-\mu_0)\big].
    \end{aligned}
    $$

    The log determinant cancels because the covariance is shared.
    Expanding each squared distance cancels the term
    $x^T\Sigma^{-1}x$ as well, leaving the linear and constant
    terms above.

With $\hat\Sigma=S_W/N$, $w_G=N S_W^{-1}\Delta$.
Thus $w_G$ is parallel to $w_F$. The Fisher direction alone does not
fix the threshold or calibrated posterior probability: the Gaussian
model additionally determines the intercept and incorporates class priors.

The posterior can be written as a sigmoid of $w_G^Tx+b$, the same
functional form as binary logistic regression. However, logistic regression
directly fits conditional labels, while Gaussian LDA fits class-conditional
feature distributions and priors. The estimates need not coincide.

## 4. What is equivalent, and what is not?

| Geometric approach | Probabilistic counterpart | Equivalence |
| --- | --- | --- |
| Ordinary least squares | MLE with fixed isotropic Gaussian noise | Same objective up to scale and constants |
| Generalized least squares | MLE with fixed general Gaussian noise covariance | Same weighted quadratic objective |
| Fisher LDA | Gaussian LDA with shared covariance | Same binary discriminant direction, using consistent mean/scatter estimates |

For ordinary and generalized least squares, the likelihood itself produces
the geometric objective. For Fisher LDA and Gaussian LDA, the criteria are
different, but their optimal discriminant direction agrees under the
shared-covariance formulation.

The matrices that induce the metric also belong to different spaces:
least squares uses an observation-noise covariance, while LDA uses a
within-class feature covariance. Whitening is mathematically analogous;
the physical or statistical meanings of the uncertainties differ.

## Takeaway

Gaussian probability turns negative log-likelihood into a quadratic form.
That makes Euclidean or Mahalanobis geometry a natural language for
estimation and classification. The next note,
[Gaussian classification and clustering](gaussian-classification-clustering.md),
uses the same idea to organize K-means, GMM, LDA and QDA.

## Related material
