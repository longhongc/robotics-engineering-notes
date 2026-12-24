---
tags: [gaussian, classification, covariance]
---

# A Unified Gaussian View of Classification and Clustering

K-means, Gaussian mixture models (GMMs), LDA and QDA are often introduced as
separate algorithms. A useful way to connect them is to ask three questions:

- Are the class or cluster assignments known?
- Does each class have its own covariance metric, or is the metric shared?
- Are assignments hard labels or soft probabilities?

These distinctions explain both their geometry and their estimation methods.
EM is an optimization algorithm, not a particular distance metric. Here we
consider EM specifically as a way to fit a Gaussian mixture.

## 1. From Euclidean to Mahalanobis distance

For a centroid $\mu_k$, K-means measures squared Euclidean distance:

$$
d_k^2(x)=\|x-\mu_k\|^2.
$$

A Gaussian with positive-definite covariance $\Sigma_k$ induces the
squared Mahalanobis distance

$$
d_k^2(x)=(x-\mu_k)^T\Sigma_k^{-1}(x-\mu_k).
$$

For example, a displacement is less surprising along a direction of large
variance than along one of small variance. Mahalanobis distance is simply
the Euclidean distance after whitening by that covariance.

But distance alone is not a Gaussian probability. The determinant measures
the volume scale of the density, and the prior controls the prevalence of
the class.

## 2. A Gaussian framework for hard and soft classification

For a latent label $k$ with probability $\pi_k$, the mixture density is

$$
p(x)=\sum_{k=1}^C\pi_k\mathcal N(x;\mu_k,\Sigma_k),
\qquad \sum_k\pi_k=1.
$$

The posterior probability (responsibility) is

$$
\gamma_k(x)=\frac{\pi_k\mathcal N(x;\mu_k,\Sigma_k)}
{\sum_j\pi_j\mathcal N(x;\mu_j,\Sigma_j)}.
$$

Choosing the largest posterior under equal error costs is equivalent to
minimizing the class score

$$
\boxed{d_k^2(x)+\log|\Sigma_k|-2\log\pi_k.}
$$

??? note "Derivation: Gaussian class score"
    Take minus twice the logarithm of
    $\pi_k\mathcal N(x;\mu_k,\Sigma_k)$.
    The result is
    $d_k^2(x)+\log|\Sigma_k|-2\log\pi_k+d\log(2\pi)$.
    The last term is common to all classes; the posterior denominator is also
    common. Neither affects the minimizing class.

With unknown labels, the mixture components are discovered from the data.
There is no guarantee that a discovered Gaussian component corresponds to
the semantic group we care about. With known labels, the Gaussian model
is trained to represent those particular groups.

## 3. Covariance constraints determine the geometry

![Three computed Gaussian or centroid decision regions for identical means but different covariance constraints.](assets/gaussian-metric-comparison.png)

*Figure 1. The means are held constant across panels. All priors are equal.
K-means uses Euclidean distances and circular contours as an illustration
of the metric; the Gaussian panels use density-based scores, including the
log determinant. A common nonspherical covariance gives linear boundaries;
individual covariances can give curved boundaries. The shared-covariance
GMM and LDA have the same decision rule when their fitted parameters agree,
although their training labels differ.*

### K-means: a fixed Euclidean metric

The standard K-means objective is

$$
\min_{\{\mu_k\},\{a_i\}}\sum_i\|x_i-\mu_{a_i}\|^2.
$$

Each point is assigned to the nearest centroid; means are then recomputed
from the assignments. The standard algorithm alternates these steps.
It estimates neither a covariance matrix nor a Gaussian likelihood.

### GMM: learned covariance metrics, unknown labels

A general GMM can learn separate $\Sigma_k$ for each component.
EM alternates an E-step (estimate responsibilities for observations) and
an M-step (update parameters using those responsibilities). In general,
posterior comparisons use both the Mahalanobis metric and Gaussian volume
and prior terms. A shared-covariance GMM uses one pooled metric but must
still infer assignments.

### QDA: individual covariance metrics, known labels

Quadratic Discriminant Analysis fits a Gaussian to each labeled group
independently. Each group has its own covariance; the score differences
are generally quadratic in the features. This is analogous to fitting a
full-covariance mixture when all component labels are observed.

### LDA: shared covariance, known labels

Gaussian LDA additionally requires all class covariances to be equal:
$\Sigma_k=\Sigma$. Its labeled-data MLEs are

$$
\hat\pi_k=N_k/N,\qquad
\hat\mu_k=\frac1{N_k}\sum_{i:y_i=k}x_i,
\qquad
\hat\Sigma=S_W/N.
$$

No E-step or iterative parameter re-estimation is required. Its decision
rule is the minimum pooled Mahalanobis distance corrected for the prior.
When priors are equal, common whitening converts it exactly into nearest
centroid classification in the whitened feature space.

??? note "Derivation: shared covariance score and linear boundary"
    In the Gaussian comparison the log determinant is now the same for every
    class, so the score becomes
    $(x-\mu_k)^T\Sigma^{-1}(x-\mu_k)-2\log\pi_k$.
    Expanding it cancels the shared $x^T\Sigma^{-1}x$ term.
    Equivalently maximize

    $$\delta_k(x)=x^T\Sigma^{-1}\mu_k-\tfrac12\mu_k^T\Sigma^{-1}\mu_k+\log\pi_k.$$

    The pairwise equality $\delta_i(x)=\delta_j(x)$ is an affine
    hyperplane. In a multiclass classifier, only portions where the tied scores
    are maximal become actual decision boundaries. All classes are scored at
    once; no independent one-vs-one training is necessary.

    For equal priors, apply $T=\Sigma^{-1/2}$ to both points and means.
    The score becomes $\|Tx-T\mu_k\|^2$.

This classifier is closely tied to Fisher LDA's discriminant directions
(see [the geometric derivation](../linear-algebra/pca-lda-rayleigh-quotients.md)
and [the probabilistic connection](geometric-optimization-gaussian-models.md)).
The full discriminant subspace has dimension at most $C-1$, whereas
there can be up to $C(C-1)/2$ pairwise equality hyperplanes.

## 4. Why K-means resembles EM

With equal priors and shared spherical covariance $\sigma^2I$,
responsibilities take the form

$$
\gamma_{ik}=
\frac{\exp(-\|x_i-\mu_k\|^2/(2\sigma^2))}
{\sum_j\exp(-\|x_i-\mu_j\|^2/(2\sigma^2))}.
$$

This is a softmax over negative squared Euclidean distances. Reducing
$\sigma^2$ sharpens the assignment until the nearest centroid receives
essentially all the responsibility (away from ties).

![Actual responsibilities for three centroids under progressively smaller shared Gaussian variance.](assets/gmm-soft-to-hard.png)

*Figure 2. The responsibilities sum to one at each location. The sharp
transition at the midpoints approaches hard nearest-centroid assignment
as the shared variance tends to zero.*

??? note "Derivation: small-variance responsibilities and centroid update"
    For observation $x_i$ with unique closest centroid $k^*$,
    factor $\exp(-d_{ik^*}^2/(2\sigma^2))$ from numerator and
    denominator. Every other component has a positive squared-distance gap,
    so its relative exponential tends to zero as $\sigma^2\to0$.
    Thus the responsibility of the closest component tends to one, and the
    others tend to zero. At exact equal distances, equal priors leave a tie.

    The EM mean update is

    $$\mu_k^{\mathrm{new}}=\frac{\sum_i\gamma_{ik}x_i}{\sum_i\gamma_{ik}}.$$

    With nonempty hard-assigned clusters, this is exactly the ordinary
    K-means centroid update. Hence K-means can be viewed as a hard-assignment
    Gaussian procedure under the stated constraints, or a small-variance
    limit, not as unrestricted Gaussian-mixture maximum likelihood.

## 5. Unified comparison

| Method | Labels during training | Covariance metric | Assignment / estimation |
| --- | --- | --- | --- |
| K-means | Unknown | Shared isotropic metric | Hard assignment; alternating updates |
| GMM | Unknown | Individual covariance | Soft responsibilities; EM |
| Tied GMM | Unknown | Shared covariance | Soft responsibilities; EM |
| QDA | Known | Individual covariance | Direct labeled-data Gaussian MLE |
| Gaussian LDA | Known | Shared covariance | Direct labeled-data Gaussian MLE |
| Nearest centroid | Known | Euclidean metric | Class means; hard nearest decision |

A fixed shared isotropic Gaussian covariance and equal priors produce the
same classifier as nearest centroid. A tied GMM and Gaussian LDA have
identical class scoring formulas but different information during training.
The latter can use observed assignments directly; the former must estimate
latent assignments.

## 6. Practical perspective

LDA is attractive when features already have useful structure and a simple
linear classifier is sufficient. Parameter estimation is noniterative,
though estimating and solving with a dense covariance can still be
expensive or unstable in high dimensions. Shrinkage can improve covariance
conditioning, and a learned feature extractor can handle nonlinear
structure before applying a linear classifier. These are design choices,
not guarantees of accuracy.

A small school example clarifies the distinction between targets: classifying
past ordinary versus honors labels is a classification task, whereas
predicting actual future mathematics scores is regression. Neither proves
which class would benefit a particular student; an unsupervised Gaussian
component need not correspond to either educational category.

## Takeaway

The central distinction is not the names of the algorithms, but what is
assumed about uncertainty and whether assignments are observed. K-means
fixes a Euclidean metric, GMM can estimate covariance metrics and latent
labels, and LDA/QDA estimate Gaussian parameters directly from labeled data.

For reference: [scikit-learn, Linear and Quadratic Discriminant Analysis](https://scikit-learn.org/stable/modules/lda_qda.html)
and [Gaussian mixture models](https://scikit-learn.org/stable/modules/mixture.html).
