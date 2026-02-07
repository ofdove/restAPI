"use strict";
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const expect = require("chai").expect;
const yaml = require('js-yaml');
const fs = require('fs');


let chai = require('chai');
const chaiHttp = require('chai-http');
chai.use(chaiHttp);
let should = chai.should();

let env;
try {
  env = yaml.safeLoad(fs.readFileSync('env.yml', 'utf8'));
} catch (e) {
  console.log(e);
}

let BASE_URL = env.BASE_URL;
let POST_SIGNUP_PATH = "/signup";
let GET_USER_PATH = "/users/";
let UPDATE_USER_PATH = "/users/";
let POST_CLOSE_PATH = "/close";

let reservedUser = {
  "user_id": "TaroYamada",
  "password": "PaSSwd4TY"
}
function randStr(len) { for (var p = ""; p.length < len; p += Math.random().toString(36).substring(2)); return p.slice(-len); }
let user4test = {
  "user_id": "TestOP" + randStr(6),
  "password": randStr(16)
}

function eqlLowerCase(actual, expected, attr) {
  expect(actual.toLowerCase()).to.eql(expected.toLowerCase(), `${attr} is expected to equal to ${expected}, but actually ${actual}`);
}

function includeLowerCase(actual, expected, attr) {
  expect(actual.toLowerCase()).to.include(expected.toLowerCase(), `${attr} is expected to include a word ${expected}, but actually ${actual}`);
}

describe("", () => {
  describe('[基本実装] POST /signup', (done) => {
    it('user_idとpasswordなしでアカウントを作成できない', (done) => {
      chai.request(BASE_URL)
        .post(POST_SIGNUP_PATH)
        .send({})
        .end((err, res) => {
          res.should.have.status(400);
          res.body.should.be.a('object');
          res.body.should.have.property('message');
          eqlLowerCase(res.body.message, 'Account creation failed', 'message');
          res.body.should.have.property('cause');
          eqlLowerCase(res.body.cause, 'Required user_id and password', 'cause');
          // includeLowerCase(res.body.cause, 'required', 'cause');
          done();
        });
    });
    it('アカウントを作成できる', (done) => {
      chai.request(BASE_URL)
        .post(POST_SIGNUP_PATH)
        .send(user4test)
        .end((err, res) => {
          res.should.have.status(200);
          res.body.should.be.a('object');
          res.body.should.have.property('message');
          eqlLowerCase(res.body.message, 'Account successfully created', 'message');
          done();
        });
    });
  });

  describe('[基本実装] GET /users/{user_id}', () => {
    it('認証なしでユーザー情報を取得できない', (done) => {
      chai.request(BASE_URL)
        .get(GET_USER_PATH + reservedUser.user_id)
        .end((err, res) => {
          res.should.have.status(401);
          res.body.should.be.a('object');
          res.body.should.have.property('message');
          eqlLowerCase(res.body.message, 'Authentication failed', 'message');
          done();
        });
    });
    it('テスト用アカウント(TaroYamada)の情報を取得できる',  (done) => {
      chai.request(BASE_URL)
        .get(GET_USER_PATH + reservedUser.user_id)
        .auth(reservedUser.user_id, reservedUser.password)
        .end((err, res) => {
          res.should.have.status(200);
          res.body.should.be.a('object');
          res.body.should.have.property('message');
          eqlLowerCase(res.body.message, 'User details by user_id', 'message');
          done();
        });
    });
    it('異なるidでアカウントの情報を取得できる', (done) => {
      chai.request(BASE_URL)
        .get(GET_USER_PATH + user4test.user_id)
        .auth(reservedUser.user_id, reservedUser.password)
        .end((err, res) => {
          res.should.have.status(200);
          res.body.should.be.a('object');
          res.body.should.have.property('message');
          eqlLowerCase(res.body.message, 'User details by user_id', 'message');
          done();
        });
    });
  });

  describe('[基本実装] PATCH /users/{user_id}', () => {
    it('認証なしでアカウントの情報を更新できない', (done) => {
      let user = {
        "nickname": "Nickname" + randStr(8),
        "comment": "Comment" + randStr(16)
      }
      chai.request(BASE_URL)
        .patch(UPDATE_USER_PATH + user4test.user_id)
        .send(user)
        .end((err, res) => {
          res.should.have.status(401);
          res.body.should.be.a('object');
          res.body.should.have.property('message');
          eqlLowerCase(res.body.message, 'Authentication failed', 'message');
          done();
        });
    });
    it('アカウントの情報を更新できる', (done) => {
      let user = {
        "nickname": "Nickname" + randStr(8),
        "comment": "Comment" + randStr(16)
      }
      chai.request(BASE_URL)
        .patch(UPDATE_USER_PATH + user4test.user_id)
        .auth(user4test.user_id, user4test.password)
        .send(user)
        .end((err, res) => {
          res.should.have.status(200);
          res.body.should.be.a('object');
          res.body.should.have.property('message');
          eqlLowerCase(res.body.message, 'User successfully updated', 'message');
          done();
        });
    });
    it('異なるユーザーのアカウントの情報を更新できない', (done) => {
      let user = {
        "nickname": "Nickname" + randStr(8),
        "comment": "Comment" + randStr(16)
      }
      chai.request(BASE_URL)
        .patch(UPDATE_USER_PATH + reservedUser.user_id)
        .auth(user4test.user_id, user4test.password)
        .send(user)
        .end((err, res) => {
          res.should.have.status(403);
          res.body.should.be.a('object');
          res.body.should.have.property('message');
          eqlLowerCase(res.body.message, 'No permission for update', 'message');
          done();
        });
    });
  });

  describe('[基本実装] POST /close', () => {
    it('認証なしでアカウントを削除できない', (done) => {
      chai.request(BASE_URL)
        .post(POST_CLOSE_PATH)
        .end((err, res) => {
          res.should.have.status(401);
          res.body.should.be.a('object');
          res.body.should.have.property('message');
          eqlLowerCase(res.body.message, 'Authentication failed', 'message');
          done();
        });
    });
    it('アカウントを削除できる', (done) => {
      chai.request(BASE_URL)
        .post(POST_CLOSE_PATH)
        .auth(user4test.user_id, user4test.password)
        .end((err, res) => {
          res.should.have.status(200);
          res.body.should.be.a('object');
          res.body.should.have.property('message');
          eqlLowerCase(res.body.message, 'Account and user successfully removed', 'message');
          done();
        });
    });
  });
});

