
export const authPaths = {
    signupPage() {
        return "/signup"
    },
    signupVerifyToken () {
        return "/signup/verifytoken"
    },
    loginPage () {
        return "/login"
    },
    loginVerifyToken () {
        return "/login/verifytoken"
    },
    forgotPassword () {
        return "/forgot-password"
    },
    resetPassword () {
        return "/reset-password"
    }
}

export const productPaths = {
    productPage () {
        return "/u/dashboard"
    },
    clientsPage () {
        return "u/clients"
    },
    projectsPage () {
        return "u/projects"
    },
    taskPage () {
        return "u/tasks"
    },
    teamPage () {
        return "u/team"
    },
    documentPage () {
        return "u/documents"
    }
}

export const appPaths = {
    onboardingPage () {
        return "/onboarding"
    }
}

export const paths = {
    auth: authPaths,
    product: productPaths,
    app: appPaths,
}