"""Learn a line by batch gradient descent. Run with python3 linear_training.py."""
from math import isfinite


TRAIN = ((0, 1), (2, 5))


def predict(x, weight, bias):
    return weight * x + bias


def batch_statistics(rows, weight, bias):
    squared_errors = 0.0
    weight_terms = 0.0
    bias_terms = 0.0
    for x, target in rows:
        error = predict(x, weight, bias) - target
        squared_errors += error * error
        weight_terms += error * x
        bias_terms += error
    count = len(rows)
    return squared_errors / (2 * count), weight_terms / count, bias_terms / count


def fit(rows, *, rate=0.1, iterations=100):
    rows = tuple(rows)
    if not rows or any(not isfinite(x) or not isfinite(target) for x, target in rows):
        raise ValueError("Provide at least one pair of finite numbers")
    if not isfinite(rate) or rate <= 0 or type(iterations) is not int or iterations < 1:
        raise ValueError("Rate and iteration count must be positive")
    weight, bias = 0.0, 0.0
    for _ in range(iterations):
        _, weight_slope, bias_slope = batch_statistics(rows, weight, bias)
        weight -= rate * weight_slope
        bias -= rate * bias_slope
        if not isfinite(weight) or not isfinite(bias):
            raise ArithmeticError("The update is not finite. Check the feature scale and learning rate.")
    return weight, bias


def library_fit(rows):
    """Solve the same linear least-squares fit without gradient descent."""
    from sklearn.linear_model import LinearRegression
    rows = tuple(rows)
    return LinearRegression().fit([[x] for x, _ in rows], [target for _, target in rows])


def main():
    print(f"Start loss {batch_statistics(TRAIN, 0, 0)[0]:.3f}")
    first_weight, first_bias = fit(TRAIN, iterations=1)
    first_loss = batch_statistics(TRAIN, first_weight, first_bias)[0]
    print(f"First step w={first_weight:.3f}, b={first_bias:.3f}, loss {first_loss:.3f}")
    weight, bias = fit(TRAIN, iterations=300)
    print(f"Final w={weight:.3f}, b={bias:.3f}, prediction for 3 items: {predict(3, weight, bias):.3f} minutes")


if __name__ == "__main__":
    main()
