const request = require('supertest');
const app =require("../index");
const { clearDatabase } = require('../db.connection');
let testAgent = request(app)
describe("lab testing:", () => {

    describe("users routes:", () => {
         let token,loginRes
         afterEach(async()=>{
            await clearDatabase()
        })
        beforeEach(async()=>{
            let newUser = {name:"eslam",email:"medhateslam886@gmail.com",password:"123456789"}
            await testAgent.post("/api/user/signup").send(newUser)
            loginRes = await testAgent.post("/api/user/login").send(newUser)
            token =loginRes.body.data
        })
        it("(GET /api/user/search) should respond with the correct user with the name requested", async() => { 
            let user = {name:"medo",email:"medo886@gmail.com",password:"555222555"}
           await testAgent.post("/api/user/signup").send(user)
            // Note: user name must be sent in request query not request params
            let res =await testAgent.get('/api/user/search').query({name:user.name})
            expect(res.status).toEqual(200);
            expect(res.body.data.name).toEqual(user.name)
        })
        it("GET /api/user/search with invalid name should respond with status 404 and '... no user with this name ...' message",  async() => { 
                let user = {name:"medo",email:"medo886@gmail.com",password:"555222555"}
           await testAgent.post("/api/user/signup").send(user)
            // Note: user name must be sent in request query not request params
            let res =await testAgent.get('/api/user/search').query({name:"MEDHAT"})
            expect(res.status).toEqual(404);
            expect(res.body.message).toMatch(/no user with this name/i)
        })
     
    })


    describe("todos routes:", () => {
        let token,loginRes,payLoad,userId,baseUrl
         afterEach(async()=>{
            await clearDatabase()
        })
        beforeEach(async()=>{
            let newUser = {name:"eslam",email:"medhateslam886@gmail.com",password:"123456789"}
            await testAgent.post("/api/user/signup").send(newUser)
            loginRes = await testAgent.post("/api/user/login").send(newUser)
            token =loginRes.body.data
            baseUrl =token.split('.')[1] // i choose part 2 of my token because it carry payLoad info
            payLoad = JSON.parse(Buffer.from(baseUrl,"base64").toString()) // i convert it to object to can get me payLoad in object format
            userId = payLoad.id
        })
        it("(PATCH /todo) with id and title: should respond with status 200 and the new todo", async() => {
            let newTodo = {title:"do your tasks"}
            let addedTodoRes=await testAgent.post('/api/todo/').send(newTodo).set({authorization:`Bearer ${token}`})
            let todo ={title:"updated title"}
            let patchRes =await testAgent.patch('/api/todo/'+addedTodoRes.body.data._id).send(todo).set({authorization:`Bearer ${token}`})
            expect(patchRes.status).toEqual(200)
            expect(patchRes.body.data.title).toEqual(todo.title)
         })

        it("(GET /api/todo/user): should respond with the user's all todos",  async() => {
            let firstTodo = {title:"first task"}
            let secondTodo = {title:"second task"}
            await testAgent.post('/api/todo/').send(firstTodo).set({authorization:`Bearer ${token}`})
            await testAgent.post('/api/todo/').send(secondTodo).set({authorization:`Bearer ${token}`})
            let allTodos =await testAgent.get("/api/todo/user").set({authorization:`Bearer ${token}`})
            expect(allTodos.status).toEqual(200)
            expect(allTodos.body.data[0].userId).toEqual(userId)
            expect(allTodos.body.data[1].userId).toEqual(userId)
            expect(allTodos.body.data[0].title).toEqual(firstTodo.title)
            expect(allTodos.body.data[1].title).toEqual(secondTodo.title)
            expect(allTodos.body.data).toHaveSize(2)
         })
         it("(GET /api/todo/user): (for a user hasn't any todo), should respond with status 200 and 'Couldn't find any todos ...' message", async() => { 
            let allTodos =await testAgent.get("/api/todo/user").set({authorization:`Bearer ${token}`})
            expect(allTodos.status).toEqual(200)
            expect(allTodos.body.message).toMatch(/Couldn't find any todos for this use/i)
          })

    })



})